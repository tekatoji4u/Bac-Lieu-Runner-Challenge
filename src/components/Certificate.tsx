/* eslint-disable @next/next/no-img-element */
import { date, km } from "@/lib/format";
import type { Program } from "@/lib/types";

export type CertificateData = {
  fullName: string;
  department: string;
  targetKm: number;
  totalKm: number;
  finishedAt: string;
  runs: number;
  code: string;
};

export function Certificate({ id, program, data }: { id: string; program: Program; data: CertificateData }) {
  const [y, m, d] = data.finishedAt.slice(0, 10).split("-");
  return (
    <div id={id} className="relative mx-auto aspect-[1.414/1] w-[1000px] overflow-hidden bg-white text-navy" style={{ fontFamily: "var(--font-be-vietnam)" }}>
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/10" />
      <div className="absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-go/10" />
      <div className="absolute inset-0 border-[14px] border-navy" />
      <div className="absolute inset-[22px] border-2 border-brand" />

      <div className="relative flex h-full flex-col items-center px-20 pt-14 pb-12 text-center">
        <div className="flex items-center gap-3">
          <img src="/icon.svg" alt="" width={56} height={56} className="rounded-lg" />
          <div className="text-left">
            <div className="text-sm font-bold uppercase tracking-wider">{program.cert_org}</div>
            <div className="text-xs text-slate-500">{program.name}</div>
          </div>
        </div>

        <h1 className="mt-8 text-5xl font-extrabold tracking-wide text-brand">{program.cert_title}</h1>
        <p className="mt-3 text-sm uppercase tracking-[0.3em] text-slate-500">Chứng nhận vận động viên</p>
        <p className="mt-4 text-5xl font-extrabold">{data.fullName}</p>
        <p className="mt-2 text-lg text-slate-600">{data.department}</p>

        <p className="mt-6 max-w-2xl text-lg">{program.cert_body}</p>
        <div className="mt-5 flex gap-10">
          <Metric label="Mục tiêu đăng ký" value={`${data.targetKm} km`} />
          <Metric label="Thành tích" value={`${km(data.totalKm, 2)} km`} />
          <Metric label="Ngày về đích" value={date(data.finishedAt)} />
        </div>

        <div className="mt-auto flex w-full items-end justify-between">
          <div className="text-left text-xs text-slate-400">Mã chứng nhận: {data.code}</div>
          <div className="text-center">
            <p className="text-sm italic">{program.cert_location}, ngày {d} tháng {m} năm {y}</p>
            <p className="mt-1 text-sm font-bold uppercase">{program.cert_signer_title}</p>
            <div className="h-14" />
            <p className="text-base font-bold">{program.cert_signer_name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-2xl font-extrabold text-navy">{value}</div>
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  );
}
