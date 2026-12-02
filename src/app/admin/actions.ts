"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { createSubscription, deleteSubscription, getSubscriptions } from "@/lib/strava";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function done(path: string, msg: string): never {
  revalidatePath("/", "layout");
  redirect(`${path}?msg=${encodeURIComponent(msg)}`);
}

// ---- Chương trình ----
export async function saveProgram(f: FormData) {
  await requireAdmin();
  const targets = str(f, "target_options")
    .split(/[,;\s]+/)
    .map(Number)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
  const paceToSec = (v: string) => {
    const [m, s = "0"] = v.split(":");
    return Number(m) * 60 + Number(s);
  };
  const start = str(f, "start_date");
  const end = str(f, "end_date");
  if (!start || !end || end < start) done("/admin", "Ngày kết thúc phải sau ngày bắt đầu");
  if (targets.length === 0) done("/admin", "Cần ít nhất một mức đăng ký");

  const { error } = await db()
    .from("program")
    .update({
      name: str(f, "name"),
      start_date: start,
      end_date: end,
      target_options: targets,
      registration_open: f.get("registration_open") === "on",
      min_distance_km: Number(str(f, "min_distance_km")) || 0,
      min_pace_sec: paceToSec(str(f, "min_pace")),
      max_pace_sec: paceToSec(str(f, "max_pace")),
      allow_manual: f.get("allow_manual") === "on",
      require_approval: f.get("require_approval") === "on",
      pace_rank_min_km: Number(str(f, "pace_rank_min_km")) || 0,
      cert_org: str(f, "cert_org"),
      cert_title: str(f, "cert_title"),
      cert_body: str(f, "cert_body"),
      cert_signer_name: str(f, "cert_signer_name"),
      cert_signer_title: str(f, "cert_signer_title"),
      cert_location: str(f, "cert_location"),
      cert_template: str(f, "cert_template") || "classic",
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  done("/admin", error ? `Lỗi: ${error.message}` : "Đã lưu cấu hình chương trình");
}

export async function registerWebhook() {
  await requireAdmin();
  try {
    for (const s of await getSubscriptions()) await deleteSubscription(s.id);
    await createSubscription();
  } catch (e) {
    done("/admin", `Đăng ký webhook thất bại: ${(e as Error).message}`);
  }
  done("/admin", "Đã đăng ký webhook Strava");
}

// ---- Phòng ban ----
export async function addDepartment(f: FormData) {
  await requireAdmin();
  const names = str(f, "names").split("\n").map((s) => s.trim()).filter(Boolean);
  if (names.length === 0) done("/admin/departments", "Nhập tên phòng ban");
  const { count } = await db().from("departments").select("*", { count: "exact", head: true });
  const { error } = await db()
    .from("departments")
    .insert(names.map((name, i) => ({ name, sort_order: (count ?? 0) + i + 1 })));
  done("/admin/departments", error ? (error.code === "23505" ? "Tên phòng ban đã tồn tại" : error.message) : `Đã thêm ${names.length} phòng ban`);
}

export async function updateDepartment(f: FormData) {
  await requireAdmin();
  const { error } = await db()
    .from("departments")
    .update({ name: str(f, "name"), sort_order: Number(str(f, "sort_order")) || 0 })
    .eq("id", Number(f.get("id")));
  done("/admin/departments", error ? error.message : "Đã lưu");
}

export async function deleteDepartment(f: FormData) {
  await requireAdmin();
  await db().from("departments").delete().eq("id", Number(f.get("id")));
  done("/admin/departments", "Đã xoá phòng ban (thành viên chuyển về Chưa có phòng)");
}

// ---- Thành viên ----
export async function updateMember(f: FormData) {
  const admin = await requireAdmin();
  const id = str(f, "id");
  const role = str(f, "role") === "admin" ? "admin" : "user";
  const isActive = f.get("is_active") === "on";
  if (id === admin.id && (role !== "admin" || !isActive)) done("/admin/members", "Không thể tự bỏ quyền hoặc khoá chính mình");
  const { error } = await db()
    .from("app_users")
    .update({
      full_name: str(f, "full_name"),
      department_id: Number(str(f, "department_id")) || null,
      target_km: Number(str(f, "target_km")),
      role,
      is_active: isActive,
    })
    .eq("id", id);
  done("/admin/members", error ? error.message : "Đã lưu thành viên");
}

export async function resetPassword(f: FormData) {
  await requireAdmin();
  const pw = str(f, "password");
  if (pw.length < 6) done("/admin/members", "Mật khẩu mới tối thiểu 6 ký tự");
  await db().from("app_users").update({ password_hash: await bcrypt.hash(pw, 10) }).eq("id", str(f, "id"));
  done("/admin/members", "Đã đặt lại mật khẩu");
}

export async function deleteMember(f: FormData) {
  const admin = await requireAdmin();
  const id = str(f, "id");
  if (id === admin.id) done("/admin/members", "Không thể xoá chính mình");
  await db().from("app_users").delete().eq("id", id);
  done("/admin/members", "Đã xoá thành viên và toàn bộ hoạt động");
}

// ---- Duyệt hoạt động ----
export async function reviewActivity(review: "approved" | "rejected" | null, f: FormData) {
  await requireAdmin();
  const back = str(f, "back") || "/admin/activities";
  await db()
    .from("activities")
    .update({
      review,
      review_note: str(f, "note") || null,
    })
    .eq("id", Number(f.get("id")));
  revalidatePath("/", "layout");
  redirect(back);
}
