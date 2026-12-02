import ExcelJS from "exceljs";
import { getCurrentUser } from "@/lib/auth";
import { getAllStats } from "@/lib/data";
import { evaluate } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return new Response("Forbidden", { status: 403 });

  const s = await getAllStats();
  const wb = new ExcelJS.Workbook();
  const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
  const paceStr = (sec: number | null) => (sec ? `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}` : "");
  const style = (ws: ExcelJS.Worksheet) => {
    ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F2A44" } };
    ws.views = [{ state: "frozen", ySplit: 1 }];
  };

  const members = wb.addWorksheet("Thành viên");
  members.columns = [
    { header: "Hạng", key: "rank", width: 6 },
    { header: "Họ tên", key: "name", width: 26 },
    { header: "Tên đăng nhập", key: "username", width: 16 },
    { header: "Phòng ban", key: "dept", width: 22 },
    { header: "Mục tiêu (km)", key: "target", width: 12 },
    { header: "Km hợp lệ", key: "km", width: 11 },
    { header: "% hoàn thành", key: "pct", width: 12 },
    { header: "Số buổi", key: "runs", width: 9 },
    { header: "Pace TB (/km)", key: "pace", width: 12 },
    { header: "Buổi dài nhất (km)", key: "longest", width: 15 },
    { header: "Ngày về đích", key: "finished", width: 18 },
  ];
  [...s.runners]
    .sort((a, b) => b.totalKm - a.totalKm)
    .forEach((r, i) =>
      members.addRow({
        rank: i + 1,
        name: r.user.full_name,
        username: r.user.username,
        dept: r.department,
        target: r.user.target_km,
        km: round(r.totalKm),
        pct: round(r.progress * 100, 1),
        runs: r.runs,
        pace: paceStr(r.avgPace),
        longest: round(r.longestKm),
        finished: r.finishedAt?.replace("T", " ").slice(0, 16) ?? "",
      }),
    );
  style(members);

  const depts = wb.addWorksheet("Phòng ban");
  depts.columns = [
    { header: "Hạng", key: "rank", width: 6 },
    { header: "Phòng ban", key: "name", width: 26 },
    { header: "Số người", key: "members", width: 10 },
    { header: "Tổng km", key: "km", width: 11 },
    { header: "TB km/người", key: "avg", width: 12 },
    { header: "Số người về đích", key: "finishers", width: 15 },
  ];
  s.departmentStats.forEach((d, i) =>
    depts.addRow({ rank: i + 1, name: d.name, members: d.members, km: round(d.totalKm), avg: round(d.avgKm), finishers: d.finishers }),
  );
  style(depts);

  const acts = wb.addWorksheet("Hoạt động");
  acts.columns = [
    { header: "Thời gian", key: "time", width: 18 },
    { header: "Họ tên", key: "name", width: 26 },
    { header: "Tên hoạt động", key: "title", width: 30 },
    { header: "Km", key: "km", width: 9 },
    { header: "Thời gian chạy (phút)", key: "min", width: 12 },
    { header: "Pace (/km)", key: "pace", width: 10 },
    { header: "Hợp lệ", key: "valid", width: 8 },
    { header: "Lý do / ghi chú", key: "reason", width: 40 },
    { header: "Nguồn", key: "source", width: 10 },
    { header: "Link minh chứng", key: "link", width: 40 },
  ];
  const names = new Map(s.users.map((u) => [u.id, u.full_name]));
  for (const a of s.activities) {
    const ev = evaluate(a, s.program);
    acts.addRow({
      time: a.start_date_local.replace("T", " ").slice(0, 16),
      name: names.get(a.user_id),
      title: a.name,
      km: round(a.distance_m / 1000),
      min: round(a.moving_time_s / 60, 1),
      pace: paceStr(a.moving_time_s / (a.distance_m / 1000)),
      valid: ev.valid ? "Có" : "Không",
      reason: [...ev.reasons, a.review_note].filter(Boolean).join(", "),
      source: a.source === "manual" ? "Tự nộp" : "Strava",
      link: a.evidence_url ?? (a.source === "strava" ? `https://www.strava.com/activities/${a.id}` : ""),
    });
  }
  style(acts);

  const buf = await wb.xlsx.writeBuffer();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  return new Response(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="bao-cao-bl-run-${today}.xlsx"`,
    },
  });
}
