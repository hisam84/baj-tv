import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import type { GeneralSettings } from "@/lib/settings";

interface FooterLink {
  id: string;
  label: string;
  href: string;
}

export function PublicFooter({
  settings,
  links,
}: {
  settings: GeneralSettings;
  links: FooterLink[];
}) {
  return (
    <footer className="mt-14 border-t border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#0B1120]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt={settings.siteName}
                className="h-10 w-auto object-contain"
              />
              <span className="text-2xl font-bold text-[#0F172A] dark:text-white">
                {settings.siteName}
              </span>
            </Link>
            {settings.bio && (
              <p className="mt-3 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                {settings.bio}
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              {settings.tagline}। সম্পাদক ও প্রকাশক: {settings.editorName} ({settings.publisherName})।
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">
              প্রয়োজনীয় লিংক
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
              {links.map((link) => (
                <li key={link.id}>
                  <Link href={link.href} className="hover:text-[#DC2626] transition">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/photos" className="hover:text-[#DC2626] transition">
                  ছবি গ্যালারি
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-[#DC2626] transition">
                  ভিডিও সংবাদ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">
              যোগাযোগ
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#DC2626]" />
                <span className="font-en">{settings.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#DC2626]" />
                <span className="font-en">{settings.phone}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row dark:border-[#1E293B] dark:text-[#94A3B8]">
          <p>{settings.copyrightText}</p>
          <p className="font-en">
            Developed by:{" "}
            <a
              href="https://hisam.beepsystems.com.bd/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#0F172A] hover:text-[#DC2626] transition dark:text-white dark:hover:text-[#DC2626]"
            >
              Hisam Uddin
            </a>
          </p>
          <p>সকল তথ্য ও সংবাদ কপিরাইট দ্বারা সংরক্ষিত</p>
        </div>
      </div>
    </footer>
  );
}
