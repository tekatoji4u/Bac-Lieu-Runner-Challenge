import type { Activity, AppUser, Department, Program } from "./types";

export const RUN_TYPES = ["Run", "TrailRun", "VirtualRun"];

export type Evaluation = { valid: boolean; reasons: string[] };

// Kiểm tra một hoạt động theo luật của chương trình. Quyết định của quản trị viên luôn thắng.
export function evaluate(a: Activity, p: Program): Evaluation {
  const reasons: string[] = [];
  const day = a.start_date_local.slice(0, 10);
  const km = a.distance_m / 1000;
  const pace = km > 0 ? a.moving_time_s / km : Infinity;

  if (!RUN_TYPES.includes(a.sport_type)) reasons.push("Không phải chạy bộ");
  if (day < p.start_date || day > p.end_date) reasons.push("Ngoài thời gian chương trình");
  if (a.source === "strava" && a.manual && !p.allow_manual) reasons.push("Nhập tay");
  if (km < Number(p.min_distance_km)) reasons.push(`Dưới ${p.min_distance_km} km`);
  if (pace < p.min_pace_sec) reasons.push("Pace quá nhanh");
  if (pace > p.max_pace_sec) reasons.push("Pace quá chậm");

  if (a.review === "approved") return { valid: true, reasons };
  if (a.review === null && a.source === "manual" && p.require_approval) reasons.push("Chờ BTC duyệt");
  if (a.review === "rejected") return { valid: false, reasons: [...reasons, "Bị BTC loại"] };
  return { valid: reasons.length === 0, reasons };
}

export type RunnerStats = {
  user: AppUser;
  department: string;
  totalKm: number;
  runs: number;
  movingTime: number;
  avgPace: number | null; // giây/km
  longestKm: number;
  progress: number; // 0..1+
  finishedAt: string | null; // thời điểm (giờ địa phương) đạt mục tiêu
};

export type DepartmentStats = {
  id: number | null;
  name: string;
  members: number;
  totalKm: number;
  avgKm: number;
  finishers: number;
};

export function computeStats(users: AppUser[], departments: Department[], activities: Activity[], program: Program) {
  const deptName = new Map(departments.map((d) => [d.id, d.name]));
  const byUser = new Map<string, Activity[]>();
  for (const a of activities) {
    if (!evaluate(a, program).valid) continue;
    const list = byUser.get(a.user_id) ?? [];
    list.push(a);
    byUser.set(a.user_id, list);
  }

  const runners: RunnerStats[] = users
    .filter((u) => u.is_active)
    .map((user) => {
      const list = (byUser.get(user.id) ?? []).sort((x, y) => x.start_date_local.localeCompare(y.start_date_local));
      let total = 0;
      let time = 0;
      let longest = 0;
      let finishedAt: string | null = null;
      for (const a of list) {
        const k = a.distance_m / 1000;
        total += k;
        time += a.moving_time_s;
        longest = Math.max(longest, k);
        if (!finishedAt && total >= user.target_km) finishedAt = a.start_date_local;
      }
      return {
        user,
        department: (user.department_id && deptName.get(user.department_id)) || "Chưa có phòng",
        totalKm: total,
        runs: list.length,
        movingTime: time,
        avgPace: total > 0 ? time / total : null,
        longestKm: longest,
        progress: user.target_km > 0 ? total / user.target_km : 0,
        finishedAt,
      };
    });

  const deptMap = new Map<number | null, DepartmentStats>();
  for (const d of departments) deptMap.set(d.id, { id: d.id, name: d.name, members: 0, totalKm: 0, avgKm: 0, finishers: 0 });
  for (const r of runners) {
    const key = r.user.department_id && deptMap.has(r.user.department_id) ? r.user.department_id : null;
    if (!deptMap.has(key)) deptMap.set(key, { id: null, name: "Chưa có phòng", members: 0, totalKm: 0, avgKm: 0, finishers: 0 });
    const d = deptMap.get(key)!;
    d.members++;
    d.totalKm += r.totalKm;
    if (r.finishedAt) d.finishers++;
  }
  const departmentStats = [...deptMap.values()]
    .filter((d) => d.members > 0)
    .map((d) => ({ ...d, avgKm: d.totalKm / d.members }))
    .sort((a, b) => b.totalKm - a.totalKm);

  const topDistance = runners.filter((r) => r.totalKm > 0).sort((a, b) => b.totalKm - a.totalKm);
  const topPace = runners
    .filter((r) => r.avgPace !== null && r.totalKm >= Number(program.pace_rank_min_km))
    .sort((a, b) => a.avgPace! - b.avgPace!);
  const earliestFinish = runners
    .filter((r) => r.finishedAt)
    .sort((a, b) => a.finishedAt!.localeCompare(b.finishedAt!));

  const totals = {
    km: runners.reduce((s, r) => s + r.totalKm, 0),
    runs: runners.reduce((s, r) => s + r.runs, 0),
    participants: runners.length,
    active: runners.filter((r) => r.runs > 0).length,
    finishers: earliestFinish.length,
  };

  return { runners, departmentStats, topDistance, topPace, earliestFinish, totals };
}
