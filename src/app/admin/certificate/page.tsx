import Link from "next/link";
import { Certificate, CERT_TEMPLATES } from "@/components/Certificate";
import { CertificateActions } from "@/components/CertificateActions";
import { FitWidth } from "@/components/FitWidth";
import { getProgram } from "@/lib/data";

export const metadata = { title: "Xem trước giấy chứng nhận" };

// Xem trước tất cả kiểu mẫu với dữ liệu giả để BTC chọn
export default async function CertificatePreview() {
  const program = await getProgram();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const target = program.target_options[1] ?? program.target_options[0] ?? 50;
  const data = {
    fullName: "Nguyễn Văn An",
    department: "Phòng Tổ chức",
    targetKm: target,
    totalKm: target + 2.35,
    finishedAt: `${today}T06:15:00`,
    runs: 12,
    code: "BLR-20261202-0A7F21",
  };
  const current = program.cert_template || "classic";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold">Xem trước giấy chứng nhận</h1>
          <p className="text-sm text-slate-500">Dữ liệu mẫu. Chọn kiểu và sửa nội dung ở trang Chương trình, mục Mẫu giấy chứng nhận.</p>
        </div>
        <Link href="/admin#certificate" className="btn-outline">✏️ Chọn kiểu / sửa mẫu</Link>
      </div>
      {CERT_TEMPLATES.map((t, i) => (
        <section key={t.key} className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">
              {i + 1}. {t.label}{" "}
              {t.key === current && <span className="ml-1 rounded bg-brand px-2 py-0.5 text-xs text-white">Đang dùng</span>}
            </h2>
            <CertificateActions targetId={`cert-${t.key}`} fileName={`mau-${t.key}`} />
          </div>
          <div className="overflow-hidden rounded-xl shadow ring-1 ring-slate-200">
            <FitWidth width={1000}>
              <Certificate id={`cert-${t.key}`} template={t.key} program={program} data={data} />
            </FitWidth>
          </div>
        </section>
      ))}
    </div>
  );
}
