"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getProgram } from "@/lib/data";
import { deauthorize, syncUser } from "@/lib/strava";

function back(msg: string): never {
  redirect(`/me?strava=${encodeURIComponent(msg)}`);
}

export async function syncNow() {
  const user = await requireUser();
  let n: number;
  try {
    n = await syncUser(user);
  } catch {
    back("Đồng bộ thất bại, vui lòng thử lại sau ít phút");
  }
  revalidatePath("/", "layout");
  back(`Đã đồng bộ ${n} buổi chạy`);
}

export async function disconnectStrava() {
  const user = await requireUser();
  await deauthorize(user);
  back("Đã ngắt kết nối Strava");
}

// Runner chỉ được đổi mức đăng ký trước ngày bắt đầu
export async function changeTarget(form: FormData) {
  const user = await requireUser();
  const program = await getProgram();
  const target = Number(form.get("target_km"));
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  if (today >= program.start_date) back("Chương trình đã bắt đầu, liên hệ BTC để đổi mức đăng ký");
  if (!program.target_options.includes(target)) back("Mức đăng ký không hợp lệ");
  await db().from("app_users").update({ target_km: target }).eq("id", user.id);
  back(`Đã đổi mức đăng ký thành ${target} km`);
}

export async function changePassword(form: FormData) {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (!(await bcrypt.compare(current, user.password_hash))) back("Mật khẩu hiện tại không đúng");
  if (next.length < 6) back("Mật khẩu mới tối thiểu 6 ký tự");
  await db().from("app_users").update({ password_hash: await bcrypt.hash(next, 10) }).eq("id", user.id);
  back("Đã đổi mật khẩu");
}
