import Link from "next/link";
import { notFound } from "next/navigation";
import { Progress } from "./Progress";
import { deleteSubmission } from "@/app/(main)/submit/actions";
import { getAllStats } from "@/lib/data";
import { photoUrls } from "@/lib/photos";
import type { AppUser } from "@/lib/types";
import { evaluate } from "@/lib/stats";
import { date, dateTime, duration, km, pace } from "@/lib/format";

export async function RunnerProfile({ userId, viewer, children }: { userId: string; viewer: AppUser; children?: React.ReactNode }) {
  const s = await getAllStats();
  const r = s.runners.find((x) => x.user.id === userId);
  if (!r) notFound();
  const activities = s.activities
    .filter((a) => a.user_id === userId)
    .reverse()
    .map((a) => ({ a, ev: evaluate(a, s.program) }));
  // Ảnh minh chứng chỉ hiện cho chính runner và quản trị viên
  const isOwner = viewer.id === userId;
  const photos = isOwner || viewer.role === "admin" ? await photoUrls(activities.map(({ a }) => a.photo_path)) : new Map<string, string>();
  const rank = s.topDistance.findIndex((x) => x.user.id === userId) + 1;

  return (
    <div className="space-y-4">
      <section className="card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold">{r.user.full_name}</h1>
            <p className="text-sm text-slate-500">
              {r.department}
              {rank > 0 && ` · hạng ${rank} toàn cơ quan`}
            </p>
          </div>
          {r.finishedAt && (
            <Link href={`/certificate/${r.user.id}`} className="btn">🏅 Giấy chứng nhận</Link>
          )}
        </div>
        <div className="mt-4">
          <div className="mb-1 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-navy">
              {km(r.totalKm)} <span className="text-base font-semibold text-slate-400">/ {r.user.target_km} km</span>
            </span>
            <span className={`text-sm font-bold ${r.finishedAt ? "text-green-600" : "text-brand"}`}>
              {r.finishedAt ? `Về đích ${date(r.finishedAt)}` : `${Math.round(r.progress * 100)}%`}
            </span>
          </div>
          <Progress value={r.progress} className="h-3" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Mini label="Số buổi" value={String(r.runs)} />
          <Mini label="Pace TB" value={`${pace(r.avgPace)} /km`} />
          <Mini label="Dài nhất" value={`${km(r.longestKm)} km`} />
          <Mini label="Thời gian" value={duration(r.movingTime)} />
        </div>
      </section>

      {children}

      <section className="card">
        <h2 className="mb-2 font-bold">Lịch sử hoạt động</h2>
        {activities.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Chưa có hoạt động trong thời gian chương trình</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {activities.map(({ a, ev }) => (
              <li key={a.id} className="flex items-center gap-3 py-2.5">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${ev.valid ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                  {ev.valid ? "✓" : "✕"}
                </span>
                <div className="min-w-0 flex-1">
                  {a.source === "strava" || a.evidence_url ? (
                    <a href={a.evidence_url ?? `https://www.strava.com/activities/${a.id}`} target="_blank" rel="noreferrer" className="block truncate text-sm font-semibold hover:text-brand">
                      {a.name || "Chạy bộ"}
                    </a>
                  ) : (
                    <span className="block truncate text-sm font-semibold">{a.name || "Chạy bộ"}</span>
                  )}
                  <div className="text-xs text-slate-500">
                    {dateTime(a.start_date_local)}
                    {!ev.valid && <span className="text-red-600"> · {ev.reasons.join(", ")}</span>}
                    {a.review === "approved" && <span className="text-green-600"> · BTC đã duyệt</span>}
                    {a.review_note && <span> · {a.review_note}</span>}
                  </div>
                  <div className="flex gap-3 text-xs">
                    {a.photo_path && photos.get(a.photo_path) && (
                      <a href={photos.get(a.photo_path)} target="_blank" rel="noreferrer" className="text-brand">Xem ảnh</a>
                    )}
                    {isOwner && a.source === "manual" && a.review === null && (
                      <form action={deleteSubmission}>
                        <input type="hidden" name="id" value={a.id} />
                        <button className="text-slate-400 hover:text-red-600">Xoá</button>
                      </form>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">{km(a.distance_m / 1000, 2)} km</div>
                  <div className="text-[11px] text-slate-400">{pace(a.moving_time_s / (a.distance_m / 1000))} /km</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="text-lg font-bold">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}
