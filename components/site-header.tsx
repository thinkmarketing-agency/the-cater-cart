import Image from "next/image";
import Link from "next/link";

const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "About" },
  { href: "/gallery", label: "Gallery" },
  { href: "/build-menu", label: "Build a Menu" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-4 z-50 px-4 pt-4">
      <div className="mx-auto max-w-6xl rounded-full border border-zinc-200/80 bg-white/95 shadow-2xl shadow-black/30 backdrop-blur">
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
          <Link href="/" aria-label="Cater Cart home" className="shrink-0">
            <Image
              src="/assets/images/cater-cart-horizontal-clear.png"
              alt="Cater Cart logo"
              width={220}
              height={64}
              priority
              className="h-auto w-[125px] md:w-[160px]"
            />
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-800 md:flex">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:opacity-70">
                {link.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/build-menu"
            className="rounded-full bg-black px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white md:text-sm"
          >
            Build a Menu
          </Link>
        </div>
      </div>
    </header>
  );
}
