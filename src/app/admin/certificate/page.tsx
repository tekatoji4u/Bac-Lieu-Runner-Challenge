import Link from "next/link";
import { Certificate } from "@/components/Certificate";
import { CertificateActions } from "@/components/CertificateActions";
import { FitWidth } from "@/components/FitWidth";
import { getProgram } from "@/lib/data";

export const metadata = { title: "Xem trước giấy chứng nhận" };

// Mẫu với dữ liệu giả để BTC xem trước khi có người về đích
export default async function CertificatePreview() {
  const program = await getProgram();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold">Xem trước giấy chứng nhận</h1>
          <p className="text-sm text-slate-500">Dữ liệu mẫu. Sửa nội dung ở trang Chương trình, mục Mẫu giấy chứng nhận.</p>
        </div>
        <Link href="/admin#certificate" className="btn-outline">✏️ Sửa mẫu</Link>
      </div>
      <CertificateActions targetId="certificate" fileName="mau-giay-chung-nhan" />
      <div className="overflow-hidden rounded-xl shadow ring-1 ring-slate-200 print:shadow-none print:ring-0">
        <FitWidth width={1000}>
          <Certificate
            id="certificate"
            program={program}
            data={{
              fullName: "Nguyễn Văn An",
              department: "Phòng Tổ chức",
              targetKm: program.target_options[1] ?? program.target_options[0] ?? 50,
              totalKm: (program.target_options[1] ?? program.target_options[0] ?? 50) + 2.35,
              finishedAt: `${today}T06:15:00`,
              runs: 12,
              code: "BLR-MAU-000000",
            }}
          />
        </FitWidth>
      </div>
    </div>
  );
}
