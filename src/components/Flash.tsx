export function Flash({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">{msg}</div>;
}
