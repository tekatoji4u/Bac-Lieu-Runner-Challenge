import "server-only";
import { db } from "./db";
import type { Activity, AppUser, Department, Program } from "./types";

export async function getProgram(): Promise<Program> {
  const { data, error } = await db().from("program").select("*").eq("id", 1).single();
  if (error) throw error;
  return { ...data, target_options: (data.target_options ?? []).map(Number) } as Program;
}

export async function getDepartments(): Promise<Department[]> {
  const { data, error } = await db().from("departments").select("*").order("sort_order").order("name");
  if (error) throw error;
  return data as Department[];
}

export async function getUsers(): Promise<AppUser[]> {
  const { data, error } = await db().from("app_users").select("*").order("full_name");
  if (error) throw error;
  return (data as AppUser[]).map((u) => ({ ...u, target_km: Number(u.target_km) }));
}

// Lấy hoạt động trong khoảng ngày của chương trình (theo giờ địa phương), phân trang 1000 dòng
export async function getActivities(program: Program, userId?: string): Promise<Activity[]> {
  const rows: Activity[] = [];
  for (let from = 0; ; from += 1000) {
    let q = db()
      .from("activities")
      .select("*")
      .gte("start_date_local", program.start_date)
      .lt("start_date_local", nextDay(program.end_date))
      .order("start_date_local")
      .range(from, from + 999);
    if (userId) q = q.eq("user_id", userId);
    const { data, error } = await q;
    if (error) throw error;
    rows.push(...(data as Activity[]).map((a) => ({ ...a, distance_m: Number(a.distance_m) })));
    if (data.length < 1000) return rows;
  }
}

export function nextDay(d: string): string {
  const t = new Date(d + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
}

export async function getAllStats() {
  const { computeStats } = await import("./stats");
  const program = await getProgram();
  const [users, departments, activities] = await Promise.all([getUsers(), getDepartments(), getActivities(program)]);
  return { program, users, departments, activities, ...computeStats(users, departments, activities, program) };
}
