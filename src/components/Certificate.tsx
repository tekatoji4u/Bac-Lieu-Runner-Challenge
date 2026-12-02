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

export const CERT_TEMPLATES = [
  { key: "classic", label: "Cổ điển", note: "Nền trắng, khung xanh navy viền cam" },
  { key: "ring", label: "Vòng về đích", note: "Nền xanh đậm, vòng 10 phòng ban của logo" },
  { key: "bib", label: "Số đeo áo", note: "Giống tấm bib thi chạy, dải màu cam xanh" },
  { key: "formal", label: "Trang trọng", note: "Nền kem, viền vàng hoa văn góc" },
] as const;

export type CertTemplate = (typeof CERT_TEMPLATES)[number]["key"];

type Props = { id: string; program: Program; data: CertificateData; template?: string };

const W = "relative mx-auto aspect-[1.414/1] w-[1000px] overflow-hidden";
const font = { fontFamily: "var(--font-be-vietnam)" };

export function Certificate({ template, ...p }: Props) {
  switch (template ?? p.program.cert_template) {
    case "ring":
      return <RingCert {...p} />;
    case "bib":
      return <BibCert {...p} />;
    case "formal":
      return <FormalCert {...p} />;
    default:
      return <ClassicCert {...p} />;
  }
}

function dateParts(d: string) {
  const [y, m, day] = d.slice(0, 10).split("-");
  return { y, m, d: day };
}

function Signature({ program, data, light = false }: Omit<Props, "id" | "template"> & { light?: boolean }) {
  const { y, m, d } = dateParts(data.finishedAt);
  return (
    <div className="text-center">
      <p className={`text-sm italic ${light ? "text-white/80" : ""}`}>
        {program.cert_location}, ngày {d} tháng {m} năm {y}
      </p>
      <p className="mt-1 text-sm font-bold uppercase">{program.cert_signer_title}</p>
      <div className="h-14" />
      <p className="text-base font-bold">{program.cert_signer_name}</p>
    </div>
  );
}

// Các cung tròn của logo A: 10 phòng ban
const ARCS = [
  ["M536.4 162.9 A350 350 0 0 1 697.5 215.2", "#FF7A1A"],
  ["M737.0 243.9 A350 350 0 0 1 836.5 380.9", "#FF9330"],
  ["M851.6 427.3 A350 350 0 0 1 851.6 596.7", "#FFAA3D"],
  ["M836.5 643.1 A350 350 0 0 1 737.0 780.1", "#FFC14D"],
  ["M697.5 808.8 A350 350 0 0 1 536.4 861.1", "#F5D04E"],
  ["M487.6 861.1 A350 350 0 0 1 326.5 808.8", "#B8D84A"],
  ["M287.0 780.1 A350 350 0 0 1 187.5 643.1", "#6FCF6B"],
  ["M172.4 596.7 A350 350 0 0 1 172.4 427.3", "#4FC08D"],
  ["M187.5 380.9 A350 350 0 0 1 287.0 243.9", "#3BAFA0"],
  ["M326.5 215.2 A350 350 0 0 1 487.6 162.9", "#2E9BB5"],
];

function Ring({ size, stroke = 72, className = "" }: { size: number; stroke?: number; className?: string }) {
  return (
    <svg viewBox="0 0 1024 1024" width={size} height={size} className={className} aria-hidden>
      <g fill="none" strokeWidth={stroke} strokeLinecap="round">
        {ARCS.map(([d, c]) => (
          <path key={d} d={d} stroke={c} />
        ))}
      </g>
    </svg>
  );
}

// ---------- 1. Cổ điển ----------
function ClassicCert({ id, program, data }: Omit<Props, "template">) {
  return (
    <div id={id} className={`${W} bg-white text-navy`} style={font}>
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
          <Signature program={program} data={data} />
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

// ---------- 2. Vòng về đích ----------
function RingCert({ id, program, data }: Omit<Props, "template">) {
  return (
    <div id={id} className={`${W} bg-navy text-white`} style={font}>
      <Ring size={700} stroke={56} className="absolute -right-56 top-1/2 -translate-y-1/2" />

      <div className="relative flex h-full flex-col px-16 py-14">
        <div className="flex items-center gap-3">
          <img src="/icon.svg" alt="" width={48} height={48} className="rounded-lg ring-1 ring-white/20" />
          <div>
            <div className="text-sm font-bold uppercase tracking-wider">{program.cert_org}</div>
            <div className="text-xs text-white/60">{program.name}</div>
          </div>
        </div>

        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.35em] text-brand-2">{program.cert_title}</p>
        <p className="mt-3 max-w-[520px] text-6xl leading-tight font-extrabold">{data.fullName}</p>
        <p className="mt-2 text-lg text-white/70">{data.department}</p>
        <p className="mt-6 max-w-[470px] text-lg text-white/90">{program.cert_body}</p>

        <div className="mt-8 flex gap-4">
          <RingStat label="Thành tích" value={`${km(data.totalKm, 1)} km`} accent />
          <RingStat label="Mục tiêu" value={`${data.targetKm} km`} />
          <RingStat label="Về đích" value={date(data.finishedAt)} />
        </div>

        <div className="mt-auto flex items-end gap-16">
          <Signature program={program} data={data} light />
          <div className="pb-1 text-xs text-white/40">Mã chứng nhận: {data.code}</div>
        </div>
      </div>

      <div className="absolute left-[874px] top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
        <span className="text-6xl font-extrabold text-white">{Math.round((data.totalKm / data.targetKm) * 100)}%</span>
        <span className="text-xs uppercase tracking-[0.3em] text-white/60">hoàn thành</span>
      </div>
    </div>
  );
}

function RingStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl px-5 py-3 ${accent ? "bg-brand text-white" : "bg-white/10"}`}>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-[11px] uppercase tracking-wider opacity-80">{label}</div>
    </div>
  );
}

// ---------- 3. Số đeo áo ----------
function BibCert({ id, program, data }: Omit<Props, "template">) {
  const bib = data.code.replace(/\D/g, "").slice(-4).padStart(4, "0");
  return (
    <div id={id} className={`${W} bg-slate-100 p-8`} style={font}>
      <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] bg-white text-navy shadow-xl">
        {["left-5 top-5", "right-5 top-5", "left-5 bottom-5", "right-5 bottom-5"].map((pos) => (
          <span key={pos} className={`absolute ${pos} h-5 w-5 rounded-full bg-slate-200 ring-2 ring-slate-300`} />
        ))}

        <div className="flex items-center justify-between bg-gradient-to-r from-brand via-brand-2 to-go px-14 py-6 text-white">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="" width={52} height={52} className="rounded-lg ring-2 ring-white/60" />
            <div>
              <div className="text-lg font-extrabold uppercase">{program.name}</div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/90">{program.cert_org}</div>
            </div>
          </div>
          <div className="text-right text-sm font-bold uppercase tracking-[0.25em]">{program.cert_title}</div>
        </div>

        <div className="flex flex-1 items-center gap-10 px-14">
          <div className="flex flex-col items-center">
            <span className="text-[130px] leading-none font-extrabold tracking-tighter text-navy">{bib}</span>
            <span className="mt-1 rounded-full bg-navy px-4 py-1 text-xs font-bold uppercase tracking-widest text-white">Finisher</span>
          </div>
          <div className="min-w-0 flex-1 border-l-4 border-dashed border-slate-200 pl-10">
            <p className="text-4xl font-extrabold">{data.fullName}</p>
            <p className="mt-1 text-lg text-slate-500">{data.department}</p>
            <p className="mt-4 text-base">{program.cert_body}</p>
            <div className="mt-5 grid grid-cols-[1fr_1fr_1.3fr] gap-2">
              <BibStat label="Thành tích" value={`${km(data.totalKm, 1)} km`} />
              <BibStat label="Mục tiêu" value={`${data.targetKm} km`} />
              <BibStat label="Về đích" value={date(data.finishedAt)} />
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between px-14 pb-8">
          <div className="text-xs text-slate-400">Mã chứng nhận: {data.code}</div>
          <Signature program={program} data={data} />
        </div>
      </div>
    </div>
  );
}

function BibStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
      <div className="whitespace-nowrap text-lg font-extrabold">{value}</div>
      <div className="text-[11px] uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  );
}

// ---------- 4. Trang trọng ----------
const GOLD = "#B8892B";

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 100 100" width={90} height={90} className={`absolute ${className}`} aria-hidden>
      <g fill="none" stroke={GOLD} strokeWidth="2.5">
        <path d="M5 60 V5 H60" />
        <path d="M15 45 V15 H45" />
        <circle cx="15" cy="15" r="6" fill={GOLD} />
        <path d="M25 25 Q40 25 45 40 Q30 35 25 25 Z" fill={GOLD} opacity="0.5" />
      </g>
    </svg>
  );
}

function FormalCert({ id, program, data }: Omit<Props, "template">) {
  return (
    <div id={id} className={`${W} text-navy`} style={{ ...font, background: "#FBF6EA" }}>
      <div className="absolute inset-[18px] border-[3px]" style={{ borderColor: GOLD }} />
      <div className="absolute inset-[28px] border" style={{ borderColor: GOLD }} />
      <Corner className="left-[18px] top-[18px]" />
      <Corner className="right-[18px] top-[18px] rotate-90" />
      <Corner className="right-[18px] bottom-[18px] rotate-180" />
      <Corner className="left-[18px] bottom-[18px] -rotate-90" />
      <Ring size={460} stroke={40} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.07]" />

      <div className="relative flex h-full flex-col items-center px-24 pt-14 pb-12 text-center">
        <p className="text-sm font-bold uppercase tracking-wider">{program.cert_org}</p>
        <p className="text-xs text-slate-500">{program.name}</p>
        <img src="/icon.svg" alt="" width={64} height={64} className="mt-4 rounded-full ring-4" style={{ ["--tw-ring-color" as string]: GOLD }} />

        <h1 className="mt-5 text-5xl font-extrabold tracking-[0.12em]" style={{ color: GOLD }}>{program.cert_title}</h1>
        <div className="mt-2 flex items-center gap-3 text-slate-400">
          <span className="h-px w-16" style={{ background: GOLD }} />
          <span className="text-xs uppercase tracking-[0.3em]">trân trọng chứng nhận</span>
          <span className="h-px w-16" style={{ background: GOLD }} />
        </div>

        <p className="mt-5 text-5xl font-bold italic">{data.fullName}</p>
        <p className="mt-2 text-lg text-slate-600">{data.department}</p>
        <p className="mt-5 max-w-2xl text-lg">
          {program.cert_body} với thành tích <b>{km(data.totalKm, 2)} km</b> trên mục tiêu {data.targetKm} km, về đích ngày{" "}
          <b>{date(data.finishedAt)}</b>.
        </p>

        <div className="mt-auto flex w-full items-end justify-between">
          <div className="text-left text-xs text-slate-400">Số: {data.code}</div>
          <Signature program={program} data={data} />
        </div>
      </div>
    </div>
  );
}
