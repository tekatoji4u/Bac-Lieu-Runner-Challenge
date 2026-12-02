import { Header } from "@/components/Header";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:pb-10">{children}</main>
    </>
  );
}
