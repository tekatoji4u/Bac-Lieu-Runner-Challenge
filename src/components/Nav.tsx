"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icon: string };

export function Nav({ items }: { items: Item[] }) {
  const path = usePathname();
  const active = (href: string) => (href === "/" || href === "/admin" ? path === href : path.startsWith(href));
  return (
    <>
      <nav className="hidden gap-1 sm:flex">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${active(i.href) ? "bg-white/15 text-white" : "text-white/70 hover:text-white"}`}
          >
            {i.label}
          </Link>
        ))}
      </nav>
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active(i.href) ? "text-brand" : "text-slate-500"}`}
          >
            <span className="text-lg leading-none">{i.icon}</span>
            {i.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
