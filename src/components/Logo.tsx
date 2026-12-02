/* eslint-disable @next/next/no-img-element */
export function Logo({ size = 36 }: { size?: number }) {
  return <img src="/icon.svg" alt="BL Run" width={size} height={size} className="rounded-lg" />;
}
