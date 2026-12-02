import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-navy px-4 pt-[max(3rem,env(safe-area-inset-top))] pb-10">
      <div className="mb-6 flex flex-col items-center text-center text-white">
        <Logo size={72} />
        <h1 className="mt-3 text-2xl font-extrabold">Bạc Liêu Runner Challenge</h1>
        <p className="text-sm text-white/60">Cùng chạy, cùng về đích</p>
      </div>
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">{children}</div>
    </main>
  );
}
