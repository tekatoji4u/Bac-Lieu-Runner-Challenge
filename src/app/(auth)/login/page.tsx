import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Đăng nhập" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <>
      <h2 className="mb-4 text-lg font-bold">Đăng nhập</h2>
      <LoginForm />
      <p className="mt-4 text-center text-sm text-slate-600">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-semibold text-brand">
          Đăng ký tham gia
        </Link>
      </p>
    </>
  );
}
