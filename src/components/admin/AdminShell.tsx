"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  FolderTree,
  Users,
  UserCheck,
  Image as ImageIcon,
  LayoutTemplate,
  Megaphone,
  Menu as MenuIcon,
  FileText,
  Globe,
  MessageSquare,
  BarChart3,
  ShieldCheck,
  Settings,
  LogOut,
  Loader2,
  ExternalLink,
  X,
} from "lucide-react";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  roleLabel: string;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/news", label: "News Articles", icon: Newspaper },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/reporters", label: "Reporters", icon: UserCheck },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/photocards", label: "Photocards", icon: LayoutTemplate },
  { href: "/admin/comments", label: "Comments", icon: MessageSquare },
  { href: "/admin/pages", label: "Static Pages", icon: FileText },
  { href: "/admin/menus", label: "Menus", icon: MenuIcon },
  { href: "/admin/ads", label: "Ad Slots", icon: Megaphone },
  { href: "/admin/seo", label: "SEO", icon: Globe },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/users", label: "Users & Roles", icon: Users },
  { href: "/admin/security", label: "Security & Backup", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.assign("/admin/login");
    } catch {
      setLoggingOut(false);
    }
  };

  if (pathname === "/admin/login") {
    return <div className="font-en min-h-screen bg-[#F8FAFC]">{children}</div>;
  }

  const renderNav = () => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition active:scale-[0.98] ${
              active
                ? "bg-[#0F172A] text-white"
                : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="font-en flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Light Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#E2E8F0] px-5">
          <img
            src="/logo.png"
            alt="Baj TV"
            className="h-9 w-auto object-contain"
          />
          <div className="leading-tight">
            <div className="text-sm font-bold text-[#0F172A]">Baj TV Admin</div>
            <div className="text-[11px] text-[#64748B]">Editorial CMS</div>
          </div>
        </div>
        {renderNav()}
        <div className="border-t border-[#E2E8F0] p-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition hover:bg-red-50 hover:text-[#DC2626] active:scale-[0.98] disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            <span>{loggingOut ? "Signing out..." : "Sign out"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-4">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt="Baj TV" className="h-8 w-auto object-contain" />
                <span className="text-sm font-bold text-[#0F172A]">Baj TV Admin</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav()}
            <div className="border-t border-[#E2E8F0] p-3">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition hover:bg-red-50 hover:text-[#DC2626] active:scale-[0.98] disabled:opacity-60"
              >
                {loggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span>{loggingOut ? "Signing out..." : "Sign out"}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0F172A] lg:hidden"
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#334155] transition hover:border-[#0F172A] hover:text-[#0F172A]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Public Site
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right leading-tight hidden sm:block">
              <div className="text-sm font-medium text-[#0F172A]">{user.name}</div>
              <div className="text-[11px] text-[#64748B]">{user.roleLabel}</div>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F172A] text-xs font-semibold text-white">
              {user.email.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
