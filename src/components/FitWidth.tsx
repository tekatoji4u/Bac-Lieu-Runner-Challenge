"use client";
import { useEffect, useRef, useState } from "react";

// Thu nhỏ nội dung có chiều rộng cố định cho vừa màn hình điện thoại
export function FitWidth({ width, children }: { width: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const s = Math.min(1, el.clientWidth / width);
      setScale(s);
      setHeight((el.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} className="w-full print:!h-auto" style={{ height: height ? height * scale : undefined }}>
      <div className="origin-top-left print:!transform-none" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
