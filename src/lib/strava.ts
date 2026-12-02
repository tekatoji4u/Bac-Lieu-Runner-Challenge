import "server-only";
import { db } from "./db";
import { getProgram, nextDay } from "./data";
import { RUN_TYPES } from "./stats";
import type { AppUser } from "./types";

const API = "https://www.strava.com/api/v3";

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Thiếu biến môi trường ${name}`);
  return v;
}

export function appUrl(): string {
  return env("APP_URL").replace(/\/$/, "");
}

export function authorizeUrl(state: string): string {
  const q = new URLSearchParams({
    client_id: env("STRAVA_CLIENT_ID"),
    redirect_uri: `${appUrl()}/api/strava/callback`,
    response_type: "code",
    approval_prompt: "auto",
    scope: "read,activity:read_all",
    state,
  });
  return `https://www.strava.com/oauth/authorize?${q}`;
}

type TokenResponse = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  athlete?: { id: number; firstname?: string; lastname?: string };
};

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: env("STRAVA_CLIENT_ID"), client_secret: env("STRAVA_CLIENT_SECRET"), ...body }),
  });
  if (!res.ok) throw new Error(`Strava token lỗi ${res.status}: ${await res.text()}`);
  return res.json();
}

export function exchangeCode(code: string) {
  return tokenRequest({ code, grant_type: "authorization_code" });
}

// Trả về access token còn hạn, tự làm mới nếu sắp hết hạn
async function accessToken(user: AppUser): Promise<string> {
  if (!user.strava_refresh_token) throw new Error("Chưa kết nối Strava");
  if (user.strava_access_token && (user.strava_expires_at ?? 0) > Date.now() / 1000 + 120) {
    return user.strava_access_token;
  }
  const t = await tokenRequest({ grant_type: "refresh_token", refresh_token: user.strava_refresh_token });
  await db()
    .from("app_users")
    .update({ strava_access_token: t.access_token, strava_refresh_token: t.refresh_token, strava_expires_at: t.expires_at })
    .eq("id", user.id);
  user.strava_access_token = t.access_token;
  user.strava_refresh_token = t.refresh_token;
  user.strava_expires_at = t.expires_at;
  return t.access_token;
}

async function stravaGet<T>(user: AppUser, path: string): Promise<T | null> {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${await accessToken(user)}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Strava API lỗi ${res.status}: ${await res.text()}`);
  return res.json();
}

type StravaActivity = {
  id: number;
  name: string;
  sport_type?: string;
  type: string;
  start_date: string;
  start_date_local: string;
  distance: number;
  moving_time: number;
  elapsed_time: number;
  manual: boolean;
  flagged: boolean;
};

function toRow(a: StravaActivity, userId: string) {
  return {
    id: a.id,
    user_id: userId,
    name: a.name,
    sport_type: a.sport_type ?? a.type,
    start_date: a.start_date,
    start_date_local: a.start_date_local.replace("Z", ""),
    distance_m: a.distance,
    moving_time_s: a.moving_time,
    elapsed_time_s: a.elapsed_time,
    manual: a.manual,
    flagged: a.flagged,
    synced_at: new Date().toISOString(),
  };
}

const isRun = (a: StravaActivity) => RUN_TYPES.includes(a.sport_type ?? a.type);

// Lưu hoặc cập nhật một hoạt động (không đụng tới cột duyệt của BTC)
async function saveActivities(list: StravaActivity[], userId: string) {
  const runs = list.filter(isRun).map((a) => toRow(a, userId));
  if (runs.length) {
    const { error } = await db().from("activities").upsert(runs, { onConflict: "id" });
    if (error) throw error;
  }
  const notRuns = list.filter((a) => !isRun(a)).map((a) => a.id);
  if (notRuns.length) await db().from("activities").delete().in("id", notRuns);
  return runs.length;
}

// Đồng bộ toàn bộ hoạt động trong thời gian chương trình
export async function syncUser(user: AppUser): Promise<number> {
  const p = await getProgram();
  const after = Math.floor(new Date(p.start_date + "T00:00:00Z").getTime() / 1000) - 86400;
  const before = Math.floor(new Date(nextDay(p.end_date) + "T00:00:00Z").getTime() / 1000) + 86400;
  let count = 0;
  for (let page = 1; page <= 10; page++) {
    const list = await stravaGet<StravaActivity[]>(user, `/athlete/activities?after=${after}&before=${before}&per_page=100&page=${page}`);
    if (!list || list.length === 0) break;
    count += await saveActivities(list, user.id);
    if (list.length < 100) break;
  }
  await db().from("app_users").update({ strava_last_sync_at: new Date().toISOString() }).eq("id", user.id);
  return count;
}

export async function syncActivity(user: AppUser, activityId: number) {
  const a = await stravaGet<StravaActivity>(user, `/activities/${activityId}`);
  if (!a) {
    await db().from("activities").delete().eq("id", activityId);
    return;
  }
  await saveActivities([a], user.id);
}

export async function deauthorize(user: AppUser) {
  try {
    const token = await accessToken(user);
    await fetch("https://www.strava.com/oauth/deauthorize", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    // vẫn xoá kết nối phía app dù Strava báo lỗi
  }
  await clearStrava(user.id);
}

export async function clearStrava(userId: string) {
  await db()
    .from("app_users")
    .update({
      strava_athlete_id: null,
      strava_athlete_name: null,
      strava_access_token: null,
      strava_refresh_token: null,
      strava_expires_at: null,
    })
    .eq("id", userId);
}

// --- Webhook subscription (một app Strava chỉ có một subscription) ---

export async function getSubscriptions(): Promise<{ id: number; callback_url: string }[]> {
  const q = new URLSearchParams({ client_id: env("STRAVA_CLIENT_ID"), client_secret: env("STRAVA_CLIENT_SECRET") });
  const res = await fetch(`${API}/push_subscriptions?${q}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Strava lỗi ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function createSubscription() {
  const body = new URLSearchParams({
    client_id: env("STRAVA_CLIENT_ID"),
    client_secret: env("STRAVA_CLIENT_SECRET"),
    callback_url: `${appUrl()}/api/strava/webhook`,
    verify_token: env("STRAVA_VERIFY_TOKEN"),
  });
  const res = await fetch(`${API}/push_subscriptions`, { method: "POST", body });
  if (!res.ok) throw new Error(`Strava lỗi ${res.status}: ${await res.text()}`);
}

export async function deleteSubscription(id: number) {
  const q = new URLSearchParams({ client_id: env("STRAVA_CLIENT_ID"), client_secret: env("STRAVA_CLIENT_SECRET") });
  const res = await fetch(`${API}/push_subscriptions/${id}?${q}`, { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new Error(`Strava lỗi ${res.status}: ${await res.text()}`);
}
