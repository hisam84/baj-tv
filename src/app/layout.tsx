import * as React from "react";
import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { NavigationProgress } from "@/components/ui/NavigationProgress";
import { getSiteBaseUrl } from "@/lib/site-url";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteBaseUrl()),
  title: {
    default: "বাজ টিভি (Baj TV) — বাংলাদেশের বিশ্বস্ত অনলাইন সংবাদ মাধ্যম",
    template: "%s | বাজ টিভি",
  },
  description:
    "জাতীয়, রাজনীতি, আন্তর্জাতিক, অর্থনীতি, খেলাধুলা, বিনোদন ও তথ্যপ্রযুক্তির সর্বশেষ ও নির্ভরযোগ্য সংবাদ পড়ুন বাজ টিভিতে।",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${inter.variable}`}
    >
      <body className="min-h-screen antialiased bg-white text-[#0F172A] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <React.Suspense fallback={null}>
            <NavigationProgress />
          </React.Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
