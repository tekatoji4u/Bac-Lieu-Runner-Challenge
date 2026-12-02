import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Flash } from "@/components/Flash";
import { getAllStats } from "@/lib/data";
import { stravaEnabled } from "@/lib/features";
import { date, km } from "@/lib/format";
import { deleteMember, resetPassword, updateMember } from "../actions";

export const metadata = { title: "Thành viên" };

export default async function AdminMembers({ searchParams }: { searchParams: Promise<{ msg?: string; q?: string }> }) {
  const { msg, q } = await searchParams;
  const s = await getAllStats();
  const strava = stravaEnabled();
  const stats = new Map(s.runners.map((r) => [r.user.id, r]));
  const needle = (q ?? "").toLowerCase();
  const users = s.users.filter((u) => !needle || u.full_name.toLowerCase().includes(needle) || u.username.includes(needle));

  return (
    <div className="space-y-4">
      <Flash msg={msg} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold">Thành viên ({users.length})</h1>
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Tìm tên hoặc tên đăng nhập" className="input w-56" />
          <button className="btn-outline">Tìm</button>
        </form>
      </div>
      <div className="card divide-y divide-slate-100 p-0 sm:p-0">
        {users.map((u) => {
          const r = stats.get(u.id);
          return (
            <details key={u.id} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">
                    {u.full_name} <span className="font-normal text-slate-400">@{u.username}</span>
                    {u.role === "admin" && <span className="ml-1 rounded bg-navy px-1.5 py-0.5 text-[10px] text-white">Quản trị</span>}
                    {!u.is_active && <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[10px] text-red-700">Đã khoá</span>}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {r?.department ?? "–"}{strava && (u.strava_athlete_id ? ` · Strava: ${u.strava_athlete_name || u.strava_athlete_id}` : " · chưa nối Strava")}
                  </div>
                </div>
                <div className="text-right text-sm">
                  <div className="font-bold">{km(r?.totalKm ?? 0)} / {u.target_km} km</div>
                  <div className="text-[11px] text-slate-400">{r?.finishedAt ? `Về đích ${date(r.finishedAt)}` : `${r?.runs ?? 0} buổi`}</div>
                </div>
              </summary>
              <div className="space-y-3 bg-slate-50 px-4 py-3">
                <form action={updateMember} className="grid gap-2 sm:grid-cols-6">
                  <input type="hidden" name="id" value={u.id} />
                  <input name="full_name" defaultValue={u.full_name} className="input sm:col-span-2" required />
                  <select name="department_id" defaultValue={u.department_id ?? ""} className="input sm:col-span-2">
                    <option value="">Chưa có phòng</option>
                    {s.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <input name="target_km" type="number" min="1" step="1" defaultValue={u.target_km} className="input" title="Mục tiêu km" />
                  <select name="role" defaultValue={u.role} className="input">
                    <option value="user">Runner</option>
                    <option value="admin">Quản trị</option>
                  </select>
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input type="checkbox" name="is_active" defaultChecked={u.is_active} /> Đang hoạt động
                  </label>
                  <button className="btn btn-sm sm:col-span-1">Lưu</button>
                </form>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={resetPassword} className="flex gap-2">
                    <input type="hidden" name="id" value={u.id} />
                    <input name="password" placeholder="Mật khẩu mới" minLength={6} className="input w-40" required />
                    <button className="btn-outline btn-sm">Đặt lại mật khẩu</button>
                  </form>
                  <Link href={`/runners/${u.id}`} className="btn-outline btn-sm">Xem trang runner</Link>
                  {r?.finishedAt && <Link href={`/certificate/${u.id}`} className="btn-outline btn-sm">Giấy chứng nhận</Link>}
                  <form action={deleteMember} className="ml-auto">
                    <input type="hidden" name="id" value={u.id} />
                    <ConfirmButton message={`Xoá ${u.full_name} và toàn bộ hoạt động?`} className="btn-outline btn-sm text-red-600">Xoá</ConfirmButton>
                  </form>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
