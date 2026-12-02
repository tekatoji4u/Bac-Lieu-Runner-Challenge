import { RunnerProfile } from "@/components/RunnerProfile";
import { requireUser } from "@/lib/auth";
import { getProgram } from "@/lib/data";
import Link from "next/link";
import { stravaEnabled } from "@/lib/features";
import { dateTime } from "@/lib/format";
import { changePassword, changeTarget, disconnectStrava, syncNow } from "./actions";

export const metadata = { title: "Của tôi" };

export default async function MePage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg: message } = await searchParams;
  const user = await requireUser();
  const program = await getProgram();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const canChangeTarget = today < program.start_date;

  return (
    <RunnerProfile userId={user.id} viewer={user}>
      {message && <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">{message}</div>}

      <Link href="/submit" className="btn w-full py-3 text-base">➕ Nộp kết quả buổi chạy</Link>

      {stravaEnabled() && (
      <section className="card">
        <h2 className="mb-2 font-bold">Kết nối Strava</h2>
        {user.strava_athlete_id ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Đã liên kết với <b>{user.strava_athlete_name || `vận động viên #${user.strava_athlete_id}`}</b>. Buổi chạy mới tự động cập nhật sau khi bạn lưu trên Strava.
              {user.strava_last_sync_at && <> Đồng bộ đầy đủ lần cuối: {dateTime(new Date(user.strava_last_sync_at).toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }))}.</>}
            </p>
            <div className="flex flex-wrap gap-2">
              <form action={syncNow}><button className="btn">🔄 Đồng bộ lại</button></form>
              <form action={disconnectStrava}><button className="btn-outline">Ngắt kết nối</button></form>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Bấm nút bên dưới, đăng nhập Strava và chọn <b>Cho phép</b>. Ứng dụng chỉ đọc hoạt động chạy bộ trong thời gian chương trình.
            </p>
            <a href="/api/strava/connect" className="btn bg-[#FC4C02]">Kết nối với Strava</a>
          </div>
        )}
      </section>
      )}

      <section className="card grid gap-4 sm:grid-cols-2">
        <form action={changeTarget} className="space-y-2">
          <h2 className="font-bold">Mức đăng ký</h2>
          <select name="target_km" defaultValue={String(user.target_km)} className="input" disabled={!canChangeTarget}>
            {program.target_options.map((t) => (
              <option key={t} value={t}>{t} km</option>
            ))}
          </select>
          {canChangeTarget ? (
            <button className="btn-outline">Lưu mức đăng ký</button>
          ) : (
            <p className="text-xs text-slate-500">Chương trình đã bắt đầu, liên hệ BTC nếu cần đổi.</p>
          )}
        </form>
        <form action={changePassword} className="space-y-2">
          <h2 className="font-bold">Đổi mật khẩu</h2>
          <input name="current" type="password" placeholder="Mật khẩu hiện tại" className="input" autoComplete="current-password" required />
          <input name="next" type="password" placeholder="Mật khẩu mới" className="input" autoComplete="new-password" minLength={6} required />
          <button className="btn-outline">Đổi mật khẩu</button>
        </form>
      </section>
    </RunnerProfile>
  );
}
