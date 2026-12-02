import Link from "next/link";
import { getAllStats } from "@/lib/data";
import { dateTime, km, pace } from "@/lib/format";
import { photoUrls } from "@/lib/photos";
import { evaluate } from "@/lib/stats";
import { reviewActivity } from "../actions";

export const metadata = { title: "Duyệt hoạt động" };

const TABS = [
  { key: "suspect", label: "Cần xem" },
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
      return a.review === null && (a.source === "manual" || !ev.valid || a.flagged);
    })
    .reverse()
    .slice(0, 300);
  const back = `/admin/activities?tab=${tab}`;
  const photos = await photoUrls(rows.map(({ a }) => a.photo_path));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.key} href={`?tab=${t.key}`} className={t.key === tab ? "btn btn-sm" : "btn-outline btn-sm"}>{t.label}</Link>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Tab Cần xem gồm bài runner tự nộp chưa xử lý và hoạt động bị luật tự loại. Bấm ảnh để xem to, đối chiếu km và thời gian, rồi <b>Duyệt</b> hoặc <b>Loại</b> (ghi chú lý do sẽ hiện cho runner). Hiển thị tối đa 300 dòng mới nhất.
      </p>
      <div className="card divide-y divide-slate-100 p-0 sm:p-0">
        {rows.length === 0 && <p className="py-8 text-center text-sm text-slate-400">Không có hoạt động nào</p>}
        {rows.map(({ a, ev }) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            {a.photo_path && photos.get(a.photo_path) ? (
              <a href={photos.get(a.photo_path)} target="_blank" rel="noreferrer" className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photos.get(a.photo_path)} alt="Ảnh kết quả" className="h-16 w-16 rounded-lg object-cover ring-1 ring-slate-200" />
                <span className={`absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${ev.valid ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                  {ev.valid ? "✓" : "✕"}
                </span>
              </a>
            ) : (
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${ev.valid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                {ev.valid ? "✓" : "✕"}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">
                {names.get(a.user_id)} ·{" "}
                {a.source === "strava" || a.evidence_url ? (
                  <a href={a.evidence_url ?? `https://www.strava.com/activities/${a.id}`} target="_blank" rel="noreferrer" className="font-normal text-brand">{a.name || "Chạy bộ"}</a>
                ) : (
                  <span className="font-normal">{a.name || "Chạy bộ"}</span>
                )}
              </div>
              <div className="text-xs text-slate-500">
                {dateTime(a.start_date_local)} · {km(a.distance_m / 1000, 2)} km · {pace(a.moving_time_s / (a.distance_m / 1000))}/km · {a.sport_type}
                {a.source === "manual" ? " · tự nộp" : a.manual ? " · nhập tay" : ""}
                {a.flagged && " · Strava gắn cờ"}
              </div>
              {ev.reasons.length > 0 && <div className="text-xs text-red-600">{ev.reasons.join(", ")}</div>}
              {a.review && (
                <div className="text-xs text-navy">
                  BTC: {a.review === "approved" ? "đã duyệt" : "đã loại"}{a.review_note && ` (${a.review_note})`}
                </div>
              )}
            </div>
            <form className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto">
              <input type="hidden" name="id" value={a.id} />
              <input type="hidden" name="back" value={back} />
              <input name="note" placeholder="Ghi chú" defaultValue={a.review_note ?? ""} className="input w-32 py-1.5 text-xs" />
              <button formAction={reviewActivity.bind(null, "approved")} className="btn-outline btn-sm text-green-700">Duyệt</button>
              <button formAction={reviewActivity.bind(null, "rejected")} className="btn-outline btn-sm text-red-600">Loại</button>
              {a.review && <button formAction={reviewActivity.bind(null, null)} className="btn-outline btn-sm">Bỏ xử lý</button>}
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
