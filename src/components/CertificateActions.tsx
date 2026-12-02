"use client";
import { useState } from "react";
import { toPng } from "html-to-image";

export function CertificateActions({ targetId, fileName }: { targetId: string; fileName: string }) {
  const [busy, setBusy] = useState(false);

  async function download() {
    const el = document.getElementById(targetId);
    if (!el) return;
    setBusy(true);
    try {
      const dataUrl = await toPng(el, { pixelRatio: 2, cacheBust: true });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `${fileName}.png`, { type: "image/png" });
      // Trên iPhone, mở bảng chia sẻ để lưu ảnh hoặc gửi Zalo/Facebook
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Giấy chứng nhận BL Run" });
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = file.name;
        a.click();
      }
    } catch {
      // người dùng huỷ chia sẻ
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button onClick={download} className="btn" disabled={busy}>{busy ? "Đang tạo ảnh..." : "📥 Tải / chia sẻ ảnh"}</button>
      <button onClick={() => window.print()} className="btn-outline">🖨️ In / lưu PDF</button>
    </div>
  );
}
