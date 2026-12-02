import Link from "next/link";
import { getAllStats } from "@/lib/data";
import { dateTime, km, pace } from "@/lib/format";
import { evaluate } from "@/lib/stats";
import { reviewActivity } from "../actions";

export const metadata = { title: "Duyệt hoạt động" };

const TABS = [
  { key: "suspect", label: "Không hợp lệ / nghi ngờ" },
  { key: "reviewed", label: "BTC đã xử lý" },
  { key: "all", label: "Tất cả" },
];

export default async function AdminActivities({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "suspect" } = await searchParams;
  const s = await getAllStats();
  const names = new Map(s.users.map((u) => [u.id, u.full_name]));
  const rows = s.activities
    .map((a) => ({ a, ev: evaluate(a, s.program) }))
    .filter(({ a, ev }) => {
      if (tab === "reviewed") return a.review !== null;
      if (tab === "all") return true;
      return a.review === null && (!ev.valid || a.flagged);
    })
    .reverse()
    .slice(0, 300);
  const back = `/admin/activities?tab=${tab}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`} className={t.key === tab ? "btn btn-sm" : "btn-outline btn-sm"}>{t.label}</Link>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Hoạt động tự bị loại theo luật ở trang Chương trình. BTC có thể <b>Duyệt</b> để tính một hoạt động bị loại, hoặc <b>Loại</b> một hoạt động gian lận. Hiển thị tối đa 300 dòng mới nhất.
      </p>
      <div className="card divide-y divide-slate-100 p-0 sm:p-0">
        {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-400">Không có hoạt động nào</p>}
        {rows.map(({ a, ev }) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${ev.valid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
              {ev.valid ? "✓" : "✕"}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">
                {names.get(a.user_id)} ·{" "}
                <a href={`https://www.strava.com/activities/${a.id}`} target="_blank" rel="noreferrer" className="font-normal text-brand">{a.name || "Chạy bộ"}</a>
              </div>
              <div className="text-xs text-slate-500">
                {dateTime(a.start_date_local)} · {km(a.distance_m / 1000, 2)} km · {pace(a.moving_time_s / (a.distance_m / 1000))}/km · {a.sport_type}
                {a.manual && " · nhập tay"}
                {a.flagged && " · Strava gắn cờ"}
              </div>
              {ev.reasons.length > 0 && <div className="text-xs text-red-600">{ev.reasons.join(", ")}</div>}
              {a.review && (
                <div className="text-xs text-navy">
                  BTC: {a.review === "approved" ? "đã duyệt" : "đã loại"}{a.review_note && ` (${a.review_note})`}
                </div>
              )}
            </div>
            <form action={reviewActivity} className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
              <input type="hidden" name="id" value={a.id} />
              <input type="hidden" name="back" value={back} />
              <input name="note" placeholder="Ghi chú" defaultValue={a.review_note ?? ""} className="input w-32 py-1.5 text-xs" />
              <button name="review" value="approved" className="btn-outline btn-sm text-green-700">Duyệt</button>
              <button name="review" value="rejected" className="btn-outline btn-sm text-red-600">Loại</button>
              {a.review && <button name="review" value="" className="btn-outline btn-sm">Bỏ xử lý</button>}
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
