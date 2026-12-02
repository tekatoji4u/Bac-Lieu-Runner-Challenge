import { RunnerProfile } from "@/components/RunnerProfile";
import { requireUser } from "@/lib/auth";

export default async function RunnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return <RunnerProfile userId={id} viewer={await requireUser()} />;
}
