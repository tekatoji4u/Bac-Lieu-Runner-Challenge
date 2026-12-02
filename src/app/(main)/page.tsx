import { Leaderboard } from "@/components/Leaderboard";
import { Progress } from "@/components/Progress";
import { getAllStats } from "@/lib/data";
import { date, dateTime, km, pace } from "@/lib/format";

export const metadata = { title: "Bảng xếp hạng" };

function status(start: string, end: string) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  if (today < start) return `bắt đầu sau ${days(today, start)} ngày`;
  if (today > end) return "đã kết thúc";
  return `còn ${days(today, end) + 1} ngày`;
}

export default async function Dashboard() {
  const s = await getAllStats();
  const maxDept = Math.max(1, ...s.departmentStats.map((d) => d.totalKm));
  const top = 10;

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-navy to-navy-2 p-5 text-white">
        <p className="text-xs uppercase tracking-widest text-white/60">
          {date(s.program.start_date)} – {date(s.program.end_date)} · {status(s.program.start_date, s.program.end_date)}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">{s.program.name}</h1>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Tổng km" value={km(s.totals.km, 0)} />
          <Stat label="Buổi chạy" value={String(s.totals.runs)} />
          <Stat label="Đang chạy" value={`${s.totals.active}/${s.totals.participants}`} />
          <Stat label="Về đích" value={String(s.totals.finishers)} accent />
        </div>
      </section>

      <section className="card">
        <h2 className="mb-3 flex items-center gap-2 font-bold">🏢 Top phòng ban</h2>
        {s.departmentStats.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Chưa có dữ liệu</p>
        ) : (
          <ol className="space-y-3">
            {s.departmentStats.map((d, i) => (
              <li key={d.name} className="flex items-center gap-3">
                <span className="w-7 text-center text-sm font-bold text-slate-400">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{d.name}</span>
                    <span className="text-sm font-bold">{km(d.totalKm)} km</span>
                  </div>
                  <Progress value={d.totalKm / maxDept} className="my-1" />
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>{d.members} người · TB {km(d.avgKm)} km/người</span>
                    <span>Về đích {d.finishers}/{d.members}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Leaderboard
          title="Chạy nhiều nhất"
          icon="🏃"
          empty="Chưa có ai chạy"
          rows={s.topDistance.slice(0, top).map((r) => ({
            id: r.user.id,
            name: r.user.full_name,
            sub: r.department,
            value: `${km(r.totalKm)} km`,
            hint: `${r.runs} buổi`,
          }))}
        />
        <Leaderboard
          title="Pace nhanh nhất"
          icon="⚡"
          empty={`Cần chạy tối thiểu ${s.program.pace_rank_min_km} km để vào bảng`}
          rows={s.topPace.slice(0, top).map((r) => ({
            id: r.user.id,
            name: r.user.full_name,
            sub: r.department,
            value: `${pace(r.avgPace)} /km`,
            hint: `${km(r.totalKm)} km`,
          }))}
        />
        <Leaderboard
          title="Về đích sớm nhất"
          icon="🏁"
          empty="Chưa có ai đạt mục tiêu"
          rows={s.earliestFinish.slice(0, top).map((r) => ({
            id: r.user.id,
            name: r.user.full_name,
            sub: `${r.department} · mục tiêu ${r.user.target_km} km`,
            value: date(r.finishedAt),
            hint: dateTime(r.finishedAt!).slice(11),
          }))}
        />
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-xl bg-white/10 p-3">
      <div className={`text-xl font-extrabold ${accent ? "text-brand-2" : ""}`}>{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-white/60">{label}</div>
    </div>
  );
}
