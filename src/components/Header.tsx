import Link from "next/link";
import { Logo } from "./Logo";
import { Nav } from "./Nav";
import { logout } from "@/app/(auth)/actions";
import type { AppUser } from "@/lib/types";

export function Header({ user, admin = false }: { user: AppUser; admin?: boolean }) {
  const items = admin
    ? [
        { href: "/admin", label: "Chương trình", icon: "⚙️" },
        { href: "/admin/departments", label: "Phòng ban", icon: "🏢" },
        { href: "/admin/members", label: "Thành viên", icon: "👥" },
        { href: "/admin/activities", label: "Hoạt động", icon: "🏃" },
        { href: "/admin/certificate", label: "Chứng nhận", icon: "🏅" },
      ]
    : [
        { href: "/", label: "Xếp hạng", icon: "🏆" },
        { href: "/submit", label: "Nộp kết quả", icon: "➕" },
        { href: "/members", label: "Thành viên", icon: "👥" },
        { href: "/me", label: "Của tôi", icon: "👤" },
      ];
  return (
    <header className="no-print sticky top-0 z-20 bg-navy pt-[env(safe-area-inset-top)] text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
        <Link href={admin ? "/admin" : "/"} className="flex items-center gap-2">
          <Logo size={34} />
          <div className="leading-tight">
            <div className="text-sm font-bold">BL Run</div>
            <div className="text-[11px] text-white/60">{admin ? "Quản trị" : "Runner Challenge"}</div>
          </div>
        </Link>
        <div className="flex-1" />
        <Nav items={items} />
        <div className="flex items-center gap-2 text-xs">
          {user.role === "admin" && (
            <Link href={admin ? "/" : "/admin"} className="rounded-lg bg-brand px-2.5 py-1.5 font-semibold">
              {admin ? "Trang chính" : "Quản trị"}
            </Link>
          )}
          <form action={logout}>
            <button className="rounded-lg px-2 py-1.5 text-white/70 hover:text-white" title={user.full_name}>
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
