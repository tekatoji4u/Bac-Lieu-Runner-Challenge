"use client";
import { useActionState, useState, startTransition } from "react";
import { submitResult } from "./actions";

// Thu nhỏ ảnh trên máy trước khi gửi để nhanh và không vượt giới hạn dung lượng
async function compress(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], "result.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export function SubmitForm({ today, minDate, maxDate }: { today: string; minDate: string; maxDate: string }) {
  const [state, action, pending] = useActionState(submitResult, undefined);
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const now = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const photo = fd.get("photo");
    if (photo instanceof File && photo.size > 0) fd.set("photo", await compress(photo));
    setBusy(false);
    startTransition(() => action(fd));
  }

  const working = pending || busy;
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="label">Ngày chạy</span>
          <input type="date" name="date" defaultValue={today} min={minDate} max={maxDate} className="input" required />
        </label>
        <label className="block">
          <span className="label">Giờ bắt đầu</span>
          <input type="time" name="time" defaultValue={now} className="input" required />
        </label>
        <label className="block">
          <span className="label">Quãng đường (km)</span>
          <input name="distance_km" inputMode="decimal" placeholder="5.25" className="input" required />
        </label>
        <label className="block">
          <span className="label">Thời gian chạy</span>
          <input name="duration" inputMode="numeric" placeholder="32:45" className="input" required />
        </label>
      </div>
      <label className="block">
        <span className="label">Link hoạt động (Strava, Garmin...) — không bắt buộc</span>
        <input name="evidence_url" type="url" inputMode="url" placeholder="https://strava.app.link/..." className="input" />
      </label>
      <label className="block">
        <span className="label">Ảnh chụp kết quả</span>
        <input
          name="photo"
          type="file"
          accept="image/*"
          required
          className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-navy file:px-3 file:py-2 file:text-white"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? URL.createObjectURL(f) : undefined);
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview && <img src={preview} alt="Ảnh kết quả" className="mt-2 max-h-64 rounded-xl ring-1 ring-slate-200" />}
      </label>
      <label className="block">
        <span className="label">Ghi chú — không bắt buộc</span>
        <input name="name" placeholder="Chạy sáng quanh công viên" className="input" />
      </label>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button className="btn w-full" disabled={working}>{working ? "Đang gửi..." : "Nộp kết quả"}</button>
    </form>
  );
}
