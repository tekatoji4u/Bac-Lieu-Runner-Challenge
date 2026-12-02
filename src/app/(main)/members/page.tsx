import Link from "next/link";
import { Progress } from "@/components/Progress";
import { getAllStats } from "@/lib/data";
import { stravaEnabled } from "@/lib/features";
import { date, km, pace } from "@/lib/format";

export const metadata = { title: "Thành viên" };

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ dept?: string }> }) {
  const { dept } = await searchParams;
  const s = await getAllStats();
  const strava = stravaEnabled();
  const rows = s.runners
    .filter((r) => !dept || String(r.user.department_id) === dept)
    .sort((a, b) => b.totalKm - a.totalKm || a.user.full_name.localeCompare(b.user.full_name));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold">Thống kê thành viên ({rows.length})</h1>
        <form className="flex gap-2">
          <select name="dept" defaultValue={dept ?? ""} className="input w-auto">
            <option value="">Tất cả phòng ban</option>
            {s.departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <button className="btn-outline">Lọc</button>
        </form>
      </div>
      <div className="card overflow-x-auto p-0 sm:p-0">
        <table className="table min-w-[720px]">
          <thead>
            <tr>
              <th className="w-10 text-center">#</th>
              <th>Thành viên</th>
              <th>Phòng ban</th>
              <th className="text-right">Km / Mục tiêu</th>
              <th className="w-40">Tiến độ</th>
              <th className="text-right">Buổi</th>
              <th className="text-right">Pace TB</th>
              <th>Về đích</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.user.id} className="hover:bg-slate-50">
                <td className="text-center text-slate-400">{i + 1}</td>
                <td>
                  <Link href={`/runners/${r.user.id}`} className="font-semibold hover:text-brand">{r.user.full_name}</Link>
                  {strava && !r.user.strava_athlete_id && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">chưa nối Strava</span>}
                </td>
                <td className="text-slate-600">{r.department}</td>
                <td className="text-right font-semibold">{km(r.totalKm)} / {r.user.target_km}</td>
                <td>
                  <Progress value={r.progress} />
                  <span className="text-[11px] text-slate-500">{Math.round(r.progress * 100)}%</span>
                </td>
                <td className="text-right">{r.runs}</td>
                <td className="text-right">{pace(r.avgPace)}</td>
                <td>{r.finishedAt ? <span className="font-semibold text-green-600">✓ {date(r.finishedAt)}</span> : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
