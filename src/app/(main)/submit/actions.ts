"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getProgram } from "@/lib/data";
import { parseDuration } from "@/lib/format";

export type SubmitState = { error?: string } | undefined;

const MAX_PHOTO = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function submitResult(_: SubmitState, f: FormData): Promise<SubmitState> {
  const user = await requireUser();
  const program = await getProgram();

  const day = String(f.get("date") ?? "");
  const time = String(f.get("time") ?? "") || "06:00";
  const km = Number(String(f.get("distance_km") ?? "").replace(",", "."));
  const seconds = parseDuration(String(f.get("duration") ?? ""));
  const link = String(f.get("evidence_url") ?? "").trim();
  const name = String(f.get("name") ?? "").trim().slice(0, 120);
  const photo = f.get("photo");

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}$/.test(time)) return { error: "Ngày giờ không hợp lệ" };
  if (day < program.start_date || day > program.end_date) return { error: "Ngày chạy phải nằm trong thời gian chương trình" };
  if (day > today) return { error: "Không thể nộp kết quả cho ngày trong tương lai" };
  if (!(km > 0 && km <= 100)) return { error: "Quãng đường không hợp lệ" };
  if (!seconds) return { error: "Thời gian chạy nhập theo dạng giờ:phút:giây hoặc phút:giây, ví dụ 45:30" };
  if (link && !/^https?:\/\/\S+$/i.test(link)) return { error: "Link hoạt động phải bắt đầu bằng https://" };
  if (!(photo instanceof File) || photo.size === 0) return { error: "Vui lòng tải lên ảnh chụp kết quả" };
  if (photo.size > MAX_PHOTO || !TYPES[photo.type]) return { error: "Ảnh phải là JPG/PNG/WebP và nhỏ hơn 5 MB" };

  const path = `${user.id}/${crypto.randomUUID()}.${TYPES[photo.type]}`;
  const up = await db().storage.from("evidence").upload(path, photo, { contentType: photo.type });
  if (up.error) return { error: "Không tải được ảnh, vui lòng thử lại" };

  const { error } = await db()
    .from("activities")
    .insert({
      user_id: user.id,
      source: "manual",
      name: name || "Chạy bộ",
      sport_type: "Run",
      start_date: `${day}T${time}:00+07:00`,
      start_date_local: `${day}T${time}:00`,
      distance_m: Math.round(km * 1000),
      moving_time_s: seconds,
      elapsed_time_s: seconds,
      evidence_url: link || null,
      photo_path: path,
      submitted_at: new Date().toISOString(),
    });
  if (error) {
    await db().storage.from("evidence").remove([path]);
    return { error: error.code === "23505" ? "Link hoạt động này đã được nộp trước đó" : "Không lưu được kết quả, vui lòng thử lại" };
  }

  revalidatePath("/", "layout");
  redirect(`/me?msg=${encodeURIComponent(`Đã nộp ${km} km. Cảm ơn bạn!`)}`);
}

// Runner xoá bài nộp của mình khi BTC chưa xử lý
export async function deleteSubmission(f: FormData) {
  const user = await requireUser();
  const id = Number(f.get("id"));
  const { data } = await db().from("activities").select("photo_path").eq("id", id).eq("user_id", user.id).eq("source", "manual").is("review", null).maybeSingle();
  if (data) {
    await db().from("activities").delete().eq("id", id);
    if (data.photo_path) await db().storage.from("evidence").remove([data.photo_path]);
  }
  revalidatePath("/", "layout");
  redirect("/me?msg=" + encodeURIComponent(data ? "Đã xoá bài nộp" : "Không xoá được bài đã được BTC xử lý"));
}
