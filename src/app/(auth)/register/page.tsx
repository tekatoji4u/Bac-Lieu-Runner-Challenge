import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDepartments, getProgram } from "@/lib/data";
import { RegisterForm } from "./RegisterForm";

export const metadata = { title: "Đăng ký" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/");
  const [program, departments] = await Promise.all([getProgram(), getDepartments()]);
  return (
    <>
      <h2 className="mb-1 text-lg font-bold">Đăng ký tham gia</h2>
      <p className="mb-4 text-sm text-slate-500">{program.name}</p>
      {program.registration_open ? (
        <RegisterForm departments={departments} targets={program.target_options} />
      ) : (
        <p className="text-sm text-slate-600">Chương trình đã đóng đăng ký.</p>
      )}
      <p className="mt-4 text-center text-sm text-slate-600">
        Đã có tài khoản?{" "}
        <Link href="/login" className="font-semibold text-brand">Đăng nhập</Link>
      </p>
    </>
  );
}
