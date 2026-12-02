import { NextResponse, after } from "next/server";
import { db } from "@/lib/db";
import { clearStrava, syncActivity } from "@/lib/strava";
import type { AppUser } from "@/lib/types";

// Strava gọi GET một lần khi đăng ký webhook để xác minh
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  if (q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === process.env.STRAVA_VERIFY_TOKEN) {
    return NextResponse.json({ "hub.challenge": q.get("hub.challenge") });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

type StravaEvent = {
  object_type: "activity" | "athlete";
  object_id: number;
  aspect_type: "create" | "update" | "delete";
  owner_id: number;
  subscription_id: number;
  updates?: Record<string, string>;
};

// Strava đẩy sự kiện về đây; phải trả 200 trong 2 giây nên xử lý sau khi phản hồi
export async function POST(req: Request) {
  const event = (await req.json()) as StravaEvent;

  after(async () => {
    const { data } = await db().from("app_users").select("*").eq("strava_athlete_id", event.owner_id).maybeSingle();
    const user = data as AppUser | null;
    if (!user) return;

    if (event.object_type === "athlete" && event.updates?.authorized === "false") {
      await clearStrava(user.id);
      return;
    }
    if (event.object_type !== "activity") return;
    if (event.aspect_type === "delete") {
      await db().from("activities").delete().eq("id", event.object_id).eq("user_id", user.id);
    } else {
      await syncActivity(user, event.object_id);
    }
  });

  return NextResponse.json({ ok: true });
}
