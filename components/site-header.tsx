"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/menus", label: "Menus" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="px-4 pt-4">
      <div className="mx-auto max-w-6xl rounded-[26px] border border-zinc-200/80 bg-white/95 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="flex items-center justify-between gap-2 px-3 py-3 md:gap-3 md:px-6">
          <Link
            href="/"
            aria-label="Cater Cart home"
            className="justify-self-start shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Image
              src="/assets/images/cater-cart-horizontal-clear.png"
              alt="Cater Cart logo"
              width={220}
              height={64}
              priority
              className="h-auto w-[104px] md:w-[160px]"
            />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`inline-flex h-9 w-9 items-center justify-center justify-self-center rounded-full border text-sm transition lg:hidden ${
              mobileMenuOpen
                ? "border-black bg-black text-white"
                : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100"
            }`}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-site-menu"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            <span className="inline-flex h-4 w-4 items-center justify-center leading-none">
              {mobileMenuOpen ? "✕" : "☰"}
            </span>
          </button>

          <nav className="hidden items-center gap-6 text-sm text-zinc-800 lg:flex lg:text-[1.6rem]">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:opacity-70">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="justify-self-end">
            <Link
              href="/build-menu"
              className="block rounded-full bg-black px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-90 sm:px-4 sm:text-[11px] md:text-sm"
            >
              Build a Menu
            </Link>
          </div>
        </div>

        <div
          id="mobile-site-menu"
          inert={!mobileMenuOpen}
          aria-hidden={!mobileMenuOpen}
          className={`overflow-hidden transition-all duration-200 ease-out lg:hidden ${
            mobileMenuOpen ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="border-t border-zinc-200 px-4 pb-4 pt-3">
            <nav className="flex flex-col gap-2 text-sm text-zinc-800">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2 transition hover:bg-zinc-100"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
