export function Progress({ value, className = "" }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div
        className={`h-full rounded-full ${value >= 1 ? "bg-go" : "bg-gradient-to-r from-brand to-brand-2"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
