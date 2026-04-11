import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-900 px-6 py-6">
      <div className="flex justify-center">
        <Image
          src="/assets/images/cater-cart-badge-white.png"
          alt="Cater Cart badge logo"
          width={180}
          height={180}
          className="h-auto w-[132px] md:w-[160px]"
        />
      </div>
    </footer>
  );
}
