"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X, Calendar, ChevronDown, LogIn } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  children?: Array<{ id: string; name: string; slug: string }>;
}

interface PublicHeaderProps {
  siteName: string;
  tagline: string;
  banglaDate: string;
  englishDate: string;
  navItems: NavItem[];
}

export function PublicHeader({
  siteName,
  tagline,
  banglaDate,
  englishDate,
  navItems,
}: PublicHeaderProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  return (
    <>
      <header className="border-b border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#0B1120]">
        <div className="mx-auto max-w-7xl px-4">
          {/* Top utility strip */}
          <div className="hidden items-center justify-between border-b border-[#E2E8F0] py-2 text-xs text-[#64748B] sm:flex dark:border-[#1E293B] dark:text-[#94A3B8]">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#DC2626]" />
              <span>{banglaDate}</span>
              <span className="text-[#CBD5E1] dark:text-[#334155]">|</span>
              <span className="font-en">{englishDate}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/archive" className="hover:text-[#DC2626] transition">
                আর্কাইভ
              </Link>
              <Link href="/photos" className="hover:text-[#DC2626] transition">
                ছবি
              </Link>
              <Link href="/videos" className="hover:text-[#DC2626] transition">
                ভিডিও
              </Link>
              <Link
                href="/admin"
                className="font-en text-[11px] uppercase tracking-wider text-[#94A3B8] hover:text-[#DC2626] transition"
              >
                Admin
              </Link>
            </div>
          </div>

          {/* Brand Row */}
          <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2.5 group transition active:scale-[0.98]">
                <img
                  src="/logo.png"
                  alt={siteName}
                  className="h-11 w-auto sm:h-12 object-contain"
                />
                <div className="flex flex-col leading-none">
                  <span className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
                    {siteName}
                  </span>
                  <span className="hidden text-[11px] text-[#64748B] sm:block dark:text-[#94A3B8]">
                    {tagline}
                  </span>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/search"
                aria-label="সংবাদ খুঁজুন"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#64748B] transition hover:border-[#DC2626]/40 hover:text-[#0F172A] active:scale-[0.97] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#94A3B8] dark:hover:text-white"
              >
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">অনুসন্ধান</span>
              </Link>
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile Date Strip */}
          <div className="flex items-center justify-between border-t border-[#E2E8F0] py-1.5 text-[11px] text-[#64748B] sm:hidden dark:border-[#1E293B] dark:text-[#94A3B8]">
            <span className="truncate">{banglaDate}</span>
            <span className="font-en shrink-0 ml-2">{englishDate}</span>
          </div>
        </div>
      </header>

      {/* Sticky Category Nav */}
      <nav className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur dark:border-[#1E293B] dark:bg-[#0B1120]/95">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="মেনু খুলুন"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] transition hover:border-[#DC2626]/40 hover:text-[#DC2626] lg:hidden dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F1F5F9]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <ul className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto py-1 lg:overflow-visible">
            {navItems.map((item) => {
              const decodedPath = (() => {
                try {
                  return decodeURIComponent(pathname);
                } catch {
                  return pathname;
                }
              })();
              const active =
                item.href === "/"
                  ? decodedPath === "/"
                  : decodedPath.startsWith(item.href);

              return (
                <li key={item.id} className="group relative shrink-0">
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-[15px] font-medium transition active:scale-[0.97] ${
                      active
                        ? "bg-[#DC2626]/10 text-[#DC2626]"
                        : "text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#DC2626] dark:text-[#E2E8F0] dark:hover:bg-[#111827]"
                    }`}
                  >
                    {item.label}
                    {item.children && item.children.length > 0 && (
                      <ChevronDown className="h-3.5 w-3.5 opacity-60 hidden lg:inline" />
                    )}
                  </Link>
                  {item.children && item.children.length > 0 && (
                    <div className="invisible absolute left-0 top-full z-50 hidden min-w-[160px] rounded-lg border border-[#E2E8F0] bg-white py-1.5 shadow-lg opacity-0 transition group-hover:visible group-hover:opacity-100 lg:block dark:border-[#1E293B] dark:bg-[#111827]">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`${item.href}/${encodeURIComponent(sub.slug)}`}
                          className="block px-4 py-1.5 text-sm text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#DC2626] dark:text-[#E2E8F0] dark:hover:bg-[#1E293B]"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-[100] flex transition-opacity duration-300 ease-out lg:hidden ${
          drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity duration-300 ease-out ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={`relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform duration-300 ease-out will-change-transform dark:bg-[#0B1120] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 dark:border-[#1E293B]">
              <div className="flex items-center gap-2">
                <img src="/logo.png" alt={siteName} className="h-8 w-auto object-contain" />
                <span className="text-xl font-bold text-[#0F172A] dark:text-white">{siteName}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="বন্ধ করুন"
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="block rounded-lg px-3 py-2 text-base font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#DC2626] dark:text-[#F1F5F9] dark:hover:bg-[#111827]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="pt-2 mt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
                  <Link
                    href="/archive"
                    onClick={() => setDrawerOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#64748B] hover:text-[#DC2626] dark:text-[#94A3B8]"
                  >
                    আর্কাইভ
                  </Link>
                  <Link
                    href="/search"
                    onClick={() => setDrawerOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-[#64748B] hover:text-[#DC2626] dark:text-[#94A3B8]"
                  >
                    অনুসন্ধান
                  </Link>
                  <Link
                    href="/admin/login"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#DC2626] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C]"
                  >
                    <LogIn className="h-4 w-4" />
                    লগইন
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
      </div>
    </>
  );
}
