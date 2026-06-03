import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-900 px-6 py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 text-center">
        <Image
          src="/assets/images/cater-cart-badge-white.png"
          alt="Cater Cart badge logo"
          width={180}
          height={180}
          className="h-auto w-[132px] md:w-[160px]"
        />
        <div className="space-y-2 text-sm text-zinc-300">
          <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">Contact Cater Cart</p>
          <p>
            <a href="mailto:thecatercart@gmail.com" className="transition hover:text-white">
              thecatercart@gmail.com
            </a>
          </p>
          <p>
            <a href="tel:15417283720" className="transition hover:text-white">
              (541) 728-3720
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
