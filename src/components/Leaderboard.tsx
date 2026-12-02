import Link from "next/link";

export type Row = { id: string; name: string; sub: string; value: string; hint?: string };

const medal = ["🥇", "🥈", "🥉"];

export function Leaderboard({ title, icon, rows, empty }: { title: string; icon: string; rows: Row[]; empty: string }) {
  return (
    <section className="card">
      <h2 className="mb-3 flex items-center gap-2 font-bold">
        <span>{icon}</span> {title}
      </h2>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{empty}</p>
      ) : (
        <ol className="divide-y divide-slate-100">
          {rows.map((r, i) => (
            <li key={r.id}>
              <Link href={`/runners/${r.id}`} className="flex items-center gap-3 py-2 hover:bg-slate-50">
                <span className="w-7 text-center text-sm font-bold text-slate-400">{medal[i] ?? i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{r.name}</span>
                  <span className="block truncate text-xs text-slate-500">{r.sub}</span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-bold text-navy">{r.value}</span>
                  {r.hint && <span className="block text-[11px] text-slate-400">{r.hint}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
