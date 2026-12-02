"use client";
import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-3">
      <div>
        <label className="label" htmlFor="username">Tên đăng nhập</label>
        <input id="username" name="username" className="input" autoCapitalize="none" autoComplete="username" defaultValue={state?.values?.username} required />
      </div>
      <div>
        <label className="label" htmlFor="password">Mật khẩu</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Đang đăng nhập..." : "Đăng nhập"}</button>
    </form>
  );
}
