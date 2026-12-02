import { getProgram } from "@/lib/data";
import { date, pace } from "@/lib/format";
import { SubmitForm } from "./SubmitForm";

export const metadata = { title: "Nộp kết quả" };

export default async function SubmitPage() {
  const p = await getProgram();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const max = today < p.end_date ? today : p.end_date;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <section className="card">
        <h1 className="mb-1 text-xl font-extrabold">Nộp kết quả chạy</h1>
        <p className="mb-4 text-sm text-slate-500">
          Chụp màn hình buổi chạy trên app bạn dùng (Strava, Garmin, Apple Watch...) có hiện rõ ngày, quãng đường và thời gian.
        </p>
        {today < p.start_date ? (
          <p className="text-sm text-slate-600">Chương trình bắt đầu ngày {date(p.start_date)}.</p>
        ) : (
          <SubmitForm today={max} minDate={p.start_date} maxDate={max} />
        )}
      </section>
      <section className="card text-xs text-slate-500">
        <p className="mb-1 font-semibold text-slate-700">Luật tính</p>
        <ul className="list-disc space-y-0.5 pl-4">
          <li>Mỗi buổi tối thiểu {p.min_distance_km} km, pace từ {pace(p.min_pace_sec)} đến {pace(p.max_pace_sec)} phút/km.</li>
          <li>{p.require_approval ? "Kết quả được tính sau khi BTC duyệt." : "Kết quả được tính ngay; BTC kiểm tra ảnh và có thể loại bài không hợp lệ."}</li>
          <li>Mỗi link hoạt động chỉ được nộp một lần.</li>
        </ul>
      </section>
    </div>
  );
}
