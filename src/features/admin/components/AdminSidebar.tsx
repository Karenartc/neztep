"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { NeztepLogo } from "@/components/auth/neztep-logo";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/resources", icon: BookOpen, label: "Recursos" },
  { href: "/admin/events", icon: CalendarDays, label: "Eventos" },
];

export function AdminSidebar() {
  const { signOut } = useAuth();
  const pathname = usePathname();

  function isActive(href: string): boolean {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  }

  return (
    <aside className="flex w-16 md:w-64 flex-shrink-0 flex-col border-r border-[#E5E7EB] bg-white">
      <div className="p-4 border-b border-[#E5E7EB]">
        <span className="hidden md:block">
          <NeztepLogo />
        </span>
        <span className="md:hidden font-bold text-lg text-primary">N</span>
      </div>

      <nav className="flex-1 p-2" aria-label="Navegación admin">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
              isActive(item.href)
                ? "bg-[#EEE8FF] text-[#6D4AFF] font-medium"
                : "text-gray-600 hover:bg-gray-100",
            )}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <span className="hidden md:block">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-2 border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={signOut}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-[#EF4444] hover:bg-red-50"
        >
          <LogOut aria-hidden="true" className="h-5 w-5 flex-shrink-0" />
          <span className="hidden md:block text-sm">Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
