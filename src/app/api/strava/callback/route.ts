import { NextResponse } from "next/server";
import { getCurrentUser, verifyToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { exchangeCode, syncUser } from "@/lib/strava";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const back = (msg: string) => NextResponse.redirect(new URL(`/me?strava=${encodeURIComponent(msg)}`, req.url));

  const user = await getCurrentUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  if (url.searchParams.get("error")) return back("Bạn đã huỷ kết nối Strava");

  const state = await verifyToken<{ uid: string }>(url.searchParams.get("state") ?? "");
  const code = url.searchParams.get("code");
  const scope = url.searchParams.get("scope") ?? "";
  if (!state || state.uid !== user.id || !code) return back("Liên kết không hợp lệ, vui lòng thử lại");
  if (!scope.includes("activity:read")) return back("Cần cấp quyền xem hoạt động để đồng bộ. Vui lòng kết nối lại và giữ ô quyền hoạt động được chọn");

  const t = await exchangeCode(code);
  const athleteId = t.athlete?.id;
  if (!athleteId) return back("Không đọc được tài khoản Strava");

  const { data: other } = await db().from("app_users").select("id").eq("strava_athlete_id", athleteId).neq("id", user.id).maybeSingle();
  if (other) return back("Tài khoản Strava này đã liên kết với một thành viên khác");

  await db()
    .from("app_users")
    .update({
      strava_athlete_id: athleteId,
      strava_athlete_name: [t.athlete?.firstname, t.athlete?.lastname].filter(Boolean).join(" "),
      strava_access_token: t.access_token,
      strava_refresh_token: t.refresh_token,
      strava_expires_at: t.expires_at,
    })
    .eq("id", user.id);

  const fresh = { ...user, strava_access_token: t.access_token, strava_refresh_token: t.refresh_token, strava_expires_at: t.expires_at };
  try {
    const n = await syncUser(fresh);
    return back(`Đã kết nối Strava và đồng bộ ${n} buổi chạy`);
  } catch {
    return back("Đã kết nối Strava. Đồng bộ lần đầu chưa xong, hãy bấm Đồng bộ lại sau ít phút");
  }
}
