import { RunnerProfile } from "@/components/RunnerProfile";

export default async function RunnerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return <RunnerProfile userId={id} />;
}
