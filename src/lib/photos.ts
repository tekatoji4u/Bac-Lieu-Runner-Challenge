import "server-only";
import { db } from "./db";

// Tạo link xem ảnh minh chứng có hạn 1 giờ
export async function photoUrls(paths: (string | null)[]): Promise<Map<string, string>> {
  const list = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  if (list.length === 0) return new Map();
  const { data } = await db().storage.from("evidence").createSignedUrls(list, 3600);
  return new Map((data ?? []).filter((d) => d.signedUrl && d.path).map((d) => [d.path!, d.signedUrl as string]));
}
