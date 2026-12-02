import { notFound } from "next/navigation";
import { Certificate } from "@/components/Certificate";
import { CertificateActions } from "@/components/CertificateActions";
import { FitWidth } from "@/components/FitWidth";
import { getAllStats } from "@/lib/data";

export const metadata = { title: "Giấy chứng nhận" };

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getAllStats();
  const r = s.runners.find((x) => x.user.id === id);
  if (!r) notFound();

  if (!r.finishedAt) {
    return (
      <div className="card text-center">
        <p className="text-lg font-bold">{r.user.full_name} chưa đạt mục tiêu</p>
        <p className="text-sm text-slate-500">Giấy chứng nhận được tạo tự động ngay khi tổng km hợp lệ đạt mức đăng ký.</p>
      </div>
    );
  }

  const code = `BLR-${r.finishedAt.slice(0, 10).replaceAll("-", "")}-${r.user.id.slice(0, 6).toUpperCase()}`;
  return (
    <div className="space-y-4">
      <CertificateActions targetId="certificate" fileName={`chung-nhan-${r.user.username}`} />
      <div className="overflow-hidden rounded-xl shadow ring-1 ring-slate-200 print:shadow-none print:ring-0">
        <FitWidth width={1000}>
        <Certificate
          id="certificate"
          program={s.program}
          data={{
            fullName: r.user.full_name,
            department: r.department,
            targetKm: r.user.target_km,
            totalKm: r.totalKm,
            finishedAt: r.finishedAt,
            runs: r.runs,
            code,
          }}
        />
        </FitWidth>
      </div>
    </div>
  );
}
