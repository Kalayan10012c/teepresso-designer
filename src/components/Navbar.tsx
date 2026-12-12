"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Palette, ShieldCheck, Shirt } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  const linkClass = (href: string) => {
    const active =
      href === "/" ? pathname === "/" : pathname?.startsWith(href);
    return `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-[#EFE3CE] text-[#5A3421] shadow-sm"
        : "text-[#EFE3CE]/90 hover:bg-[#EFE3CE]/15 hover:text-[#EFE3CE]"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#5A3421] text-[#EFE3CE] border-b border-[#432516] shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <img
            src="/logos/teepresso-circle.png"
            alt="TEEPRESSO Logo"
            className="w-10 h-10 rounded-full object-cover shadow-sm border border-[#EFE3CE]/40 group-hover:scale-105 transition-transform"
          />
          <div className="leading-tight">
            <div className="font-bold tracking-wider text-base sm:text-lg text-[#EFE3CE]">
              TEEPRESSO
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#EFE3CE]/75">
              Custom Design Studio
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link href="/" className={linkClass("/")}>
            <Shirt className="w-4 h-4" />
            <span className="hidden sm:inline">Products</span>
          </Link>
          <Link href="/designer" className={linkClass("/designer")}>
            <Palette className="w-4 h-4" />
            <span>Studio</span>
          </Link>
          <Link href="/admin" className={linkClass("/admin")}>
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
