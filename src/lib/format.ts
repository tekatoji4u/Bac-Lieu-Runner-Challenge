export function km(n: number, digits = 1): string {
  return n.toLocaleString("vi-VN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// giây/km -> "5:32"
export function pace(secPerKm: number | null): string {
  if (!secPerKm || !isFinite(secPerKm)) return "–";
  const s = Math.round(secPerKm);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function duration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h}g${String(m).padStart(2, "0")}` : `${m} phút`;
}

// "2026-12-02" hoặc "2026-12-02T06:00:00" -> "02/12/2026"
export function date(d: string | null): string {
  if (!d) return "–";
  const [y, m, day] = d.slice(0, 10).split("-");
  return `${day}/${m}/${y}`;
}

export function dateTime(d: string): string {
  return `${date(d)} ${d.slice(11, 16)}`;
}

// "1:05:30" | "45:10" -> giây
export function parseDuration(v: string): number | null {
  const parts = v.trim().split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  const [h, m, s] = parts.length === 3 ? parts : [0, ...parts];
  if (m >= 60 || s >= 60) return null;
  return h * 3600 + m * 60 + s;
}
