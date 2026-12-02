"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, isBootstrapAdmin, startSession } from "@/lib/auth";
import { getProgram } from "@/lib/data";

export type FormState = { error?: string; values?: Record<string, string> } | undefined;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const { data } = await db().from("app_users").select("id, password_hash, is_active").eq("username", username).maybeSingle();
  if (!data || !(await bcrypt.compare(password, data.password_hash))) return { error: "Sai tên đăng nhập hoặc mật khẩu", values: { username } };
  if (!data.is_active) return { error: "Tài khoản đã bị khoá, vui lòng liên hệ Ban tổ chức", values: { username } };
  await startSession(data.id);
  redirect("/");
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  const fullName = String(form.get("full_name") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const departmentId = Number(form.get("department_id"));
  const target = Number(form.get("target_km"));

  const fail = (error: string): FormState => ({
    error,
    values: { username, full_name: fullName, department_id: String(departmentId || ""), target_km: String(target || "") },
  });

  const program = await getProgram();
  if (!program.registration_open) return fail("Chương trình đã đóng đăng ký");
  if (!/^[a-z0-9._]{3,32}$/.test(username)) return fail("Tên đăng nhập 3–32 ký tự, chỉ gồm chữ không dấu, số, dấu chấm hoặc gạch dưới");
  if (fullName.length < 2) return fail("Vui lòng nhập họ tên");
  if (password.length < 6) return fail("Mật khẩu tối thiểu 6 ký tự");
  if (password !== confirm) return fail("Mật khẩu nhập lại không khớp");
  const { count: deptCount } = await db().from("departments").select("*", { count: "exact", head: true });
  if (!departmentId && (deptCount ?? 0) > 0) return fail("Vui lòng chọn phòng ban");
  if (!program.target_options.includes(target)) return fail("Vui lòng chọn mức đăng ký");

  const { data, error } = await db()
    .from("app_users")
    .insert({
      username,
      full_name: fullName,
      password_hash: await bcrypt.hash(password, 10),
      department_id: departmentId || null,
      target_km: target,
      role: isBootstrapAdmin(username) ? "admin" : "user",
    })
    .select("id")
    .single();
  if (error) return fail(error.code === "23505" ? "Tên đăng nhập đã tồn tại" : "Không tạo được tài khoản, vui lòng thử lại");

  await startSession(data.id);
  redirect("/me");
}

export async function logout() {
  await endSession();
  redirect("/login");
}
