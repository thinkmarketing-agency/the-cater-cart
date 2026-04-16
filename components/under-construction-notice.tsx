"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const STORAGE_KEY = "cater-cart-under-construction-dismissed";

export function UnderConstructionNotice() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.sessionStorage.getItem(STORAGE_KEY) === "true";
      if (!dismissed) {
        setIsVisible(true);
      }
    } catch {
      setIsVisible(true);
    }
  }, []);

  const handleContinue = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore storage availability issues.
    }

    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black/75 px-3 py-4 backdrop-blur-sm sm:px-4 sm:py-6">
      <div className="flex min-h-full items-center justify-center">
        <div className="relative w-full max-w-xl overflow-hidden rounded-[24px] border border-white/10 bg-zinc-950/95 px-4 py-5 text-center shadow-2xl shadow-black/40 sm:px-6 sm:py-6 md:rounded-[28px] md:px-8 md:py-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-amber-300 sm:text-xs sm:tracking-[0.32em]">
            Heads up
          </p>
          <h2 className="mt-3 text-2xl leading-tight text-white sm:text-3xl md:text-4xl">
            Our site is currently under construction.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-200 sm:mt-4 sm:text-base md:text-lg">
            We&apos;re making updates behind the scenes. If you have questions or need help, please call or
            email us. Otherwise, feel free to continue browsing.
          </p>

          <div className="mt-5 flex justify-center sm:mt-6">
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex w-full max-w-[22rem] items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90 sm:text-base"
            >
              Continue to Site
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:mt-4 sm:flex-row sm:justify-center">
            <a
              href="tel:+15417283720"
              className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:opacity-90"
            >
              Call 541-728-3720
            </a>
            <a
              href="mailto:thecatercart@gmail.com"
              className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:opacity-90"
            >
              Email Us
            </a>
          </div>

          <div className="mt-4 flex justify-center md:hidden">
            <Image
              src="/assets/images/cater-cart-badge-white.png"
              alt=""
              aria-hidden="true"
              width={56}
              height={56}
              className="h-auto w-12 opacity-75"
            />
          </div>

          <Image
            src="/assets/images/cater-cart-badge-white.png"
            alt=""
            aria-hidden="true"
            width={72}
            height={72}
            className="pointer-events-none absolute bottom-4 right-4 hidden h-auto w-16 opacity-80 md:block"
          />
        </div>
      </div>
    </div>
  );
}
