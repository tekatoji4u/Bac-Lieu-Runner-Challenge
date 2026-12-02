import { Header } from "@/components/Header";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <>
      <Header user={user} admin />
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:pb-10">{children}</main>
    </>
  );
}
