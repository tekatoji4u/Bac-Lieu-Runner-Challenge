"use client";
import { useActionState } from "react";
import { register } from "../actions";
import type { Department } from "@/lib/types";

export function RegisterForm({ departments, targets }: { departments: Department[]; targets: number[] }) {
  const [state, action, pending] = useActionState(register, undefined);
  const v = state?.values ?? {};
  return (
    <form action={action} className="space-y-3">
      <div>
        <label className="label" htmlFor="full_name">Họ và tên</label>
        <input id="full_name" name="full_name" className="input" autoComplete="name" defaultValue={v.full_name} required />
      </div>
      {departments.length > 0 && (
      <div>
        <label className="label" htmlFor="department_id">Phòng ban</label>
        <select id="department_id" name="department_id" className="input" required defaultValue={v.department_id ?? ""} key={v.department_id}>
          <option value="" disabled>Chọn phòng ban</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
      )}
      <div>
        <span className="label">Mức đăng ký (km)</span>
        <div className="grid grid-cols-3 gap-2">
          {targets.map((t) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="target_km" value={t} className="peer sr-only" defaultChecked={v.target_km === String(t)} required />
              <span className="block rounded-xl py-2 text-center text-sm font-semibold ring-1 ring-slate-300 peer-checked:bg-brand peer-checked:text-white peer-checked:ring-brand">
                {t} km
              </span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="username">Tên đăng nhập</label>
        <input id="username" name="username" className="input" autoCapitalize="none" autoComplete="username" placeholder="vd: nguyenvana" defaultValue={v.username} required />
      </div>
      <div>
        <label className="label" htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" className="input" autoComplete="new-password" minLength={6} required />
      </div>
      <div>
        <label className="label" htmlFor="confirm">Nhập lại mật khẩu</label>
        <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" required />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Đang tạo..." : "Tạo tài khoản"}</button>
    </form>
  );
}
