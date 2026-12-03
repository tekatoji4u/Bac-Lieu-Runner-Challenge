import Link from "next/link";
import { Flash } from "@/components/Flash";
import { CERT_TEMPLATES } from "@/components/Certificate";
import { getAllStats } from "@/lib/data";
import { stravaEnabled } from "@/lib/features";
import { km, pace } from "@/lib/format";
import { getSubscriptions } from "@/lib/strava";
import { registerWebhook, saveProgram } from "./actions";

export const metadata = { title: "Quản trị" };

async function webhookStatus(): Promise<string> {
  try {
    const subs = await getSubscriptions();
    return subs.length ? `Đang hoạt động: ${subs[0].callback_url}` : "Chưa đăng ký";
  } catch (e) {
    return `Không kiểm tra được (${(e as Error).message.slice(0, 80)})`;
  }
}

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  const strava = stravaEnabled();
  const [s, webhook] = await Promise.all([getAllStats(), strava ? webhookStatus() : Promise.resolve("")]);
  const p = s.program;
  const connected = s.users.filter((u) => u.strava_athlete_id).length;

  return (
    <div className="space-y-4">
      <Flash msg={msg} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Box label="Thành viên" value={String(s.users.length)} />
        {strava ? <Box label="Đã nối Strava" value={`${connected}/${s.users.length}`} /> : <Box label="Đang chạy" value={`${s.totals.active}/${s.totals.participants}`} />}
        <Box label="Tổng km hợp lệ" value={km(s.totals.km, 0)} />
        <Box label="Về đích" value={String(s.totals.finishers)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <a href="/admin/export" className="btn">📊 Xuất báo cáo Excel</a>
      </div>

      <form action={saveProgram} className="space-y-4">
        <section className="card space-y-3">
          <h2 className="font-bold">Thông tin chương trình</h2>
          <Field label="Tên chương trình"><input name="name" defaultValue={p.name} className="input" required /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Ngày bắt đầu"><input type="date" name="start_date" defaultValue={p.start_date} className="input" required /></Field>
            <Field label="Ngày kết thúc"><input type="date" name="end_date" defaultValue={p.end_date} className="input" required /></Field>
          </div>
          <Field label="Các mức đăng ký (km, cách nhau bằng dấu phẩy)">
            <input name="target_options" defaultValue={p.target_options.join(", ")} className="input" required />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="registration_open" defaultChecked={p.registration_open} /> Mở đăng ký tài khoản mới
          </label>
        </section>

        <section className="card space-y-3">
          <h2 className="font-bold">Luật tính hoạt động hợp lệ</h2>
          <p className="text-xs text-slate-500">Chỉ tính buổi chạy trong thời gian chương trình. Thay đổi luật áp dụng lại cho mọi hoạt động ngay lập tức.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Quãng đường tối thiểu mỗi buổi (km)"><input name="min_distance_km" type="number" step="0.1" min="0" defaultValue={p.min_distance_km} className="input" /></Field>
            <Field label="Tối thiểu km để vào BXH pace"><input name="pace_rank_min_km" type="number" step="1" min="0" defaultValue={p.pace_rank_min_km} className="input" /></Field>
            <Field label="Pace nhanh nhất cho phép (phút:giây /km)"><input name="min_pace" defaultValue={pace(p.min_pace_sec)} pattern="\d{1,2}:\d{2}" className="input" /></Field>
            <Field label="Pace chậm nhất cho phép (phút:giây /km)"><input name="max_pace" defaultValue={pace(p.max_pace_sec)} pattern="\d{1,2}:\d{2}" className="input" /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="require_approval" defaultChecked={p.require_approval} /> Bài runner tự nộp chỉ được tính sau khi BTC duyệt
          </label>
          {strava && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="allow_manual" defaultChecked={p.allow_manual} /> Chấp nhận hoạt động nhập tay trên Strava
            </label>
          )}
        </section>

        <section id="certificate" className="card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold">Mẫu giấy chứng nhận</h2>
            <Link href="/admin/certificate" className="text-sm font-semibold text-brand">👁️ Xem trước mẫu</Link>
          </div>
          <div>
            <span className="label">Kiểu mẫu</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CERT_TEMPLATES.map((t) => (
                <label key={t.key} className="cursor-pointer">
                  <input type="radio" name="cert_template" value={t.key} defaultChecked={(p.cert_template || "classic") === t.key} className="peer sr-only" />
                  <span className="block h-full rounded-xl p-3 text-sm ring-1 ring-slate-300 peer-checked:bg-brand/10 peer-checked:ring-2 peer-checked:ring-brand">
                    <span className="block font-semibold">{t.label}</span>
                    <span className="block text-xs text-slate-500">{t.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tên cơ quan"><input name="cert_org" defaultValue={p.cert_org} className="input" /></Field>
            <Field label="Tiêu đề"><input name="cert_title" defaultValue={p.cert_title} className="input" /></Field>
          </div>
          <Field label="Nội dung chứng nhận"><input name="cert_body" defaultValue={p.cert_body} className="input" /></Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Địa danh"><input name="cert_location" defaultValue={p.cert_location} className="input" /></Field>
            <Field label="Chức danh ký"><input name="cert_signer_title" defaultValue={p.cert_signer_title} className="input" /></Field>
            <Field label="Người ký"><input name="cert_signer_name" defaultValue={p.cert_signer_name} className="input" /></Field>
          </div>
          <p className="text-xs text-slate-500">Bấm Lưu cấu hình trước, rồi Xem trước mẫu để thấy thay đổi.</p>
        </section>

        <button className="btn w-full sm:w-auto">💾 Lưu cấu hình</button>
      </form>

      {strava && (
      <section className="card space-y-2">
        <h2 className="font-bold">Webhook Strava</h2>
        <p className="text-sm text-slate-600">{webhook}</p>
        <p className="text-xs text-slate-500">Webhook giúp buổi chạy mới tự động về app vài giây sau khi runner lưu trên Strava. Chỉ cần đăng ký một lần sau khi triển khai.</p>
        <form action={registerWebhook}><button className="btn-outline">Đăng ký lại webhook</button></form>
      </section>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}
