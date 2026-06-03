"use client";

import Image from "next/image";
import { useState } from "react";

type ContactCardPopupProps = {
  buttonLabel?: string;
  buttonClassName?: string;
};

export function ContactCardPopup({
  buttonLabel = "Get in Touch",
  buttonClassName,
}: ContactCardPopupProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={
          buttonClassName ??
          "mt-6 inline-flex rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        }
      >
        {buttonLabel}
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-[80] overflow-y-auto bg-black/70 px-4 py-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOpen(false)}
        >
          <div className="flex min-h-full items-center justify-center">
            <div
              className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[28px] bg-white p-6 text-black shadow-2xl shadow-black/40 md:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute right-4 top-4 rounded-full border border-zinc-300 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-600 hover:bg-zinc-100"
                aria-label="Close contact card"
              >
                Close
              </button>

              <div className="pr-16">
                <Image
                  src="/assets/images/cater-cart-horizontal-clear.png"
                  alt="Cater Cart logo"
                  width={240}
                  height={70}
                  className="h-auto w-[150px] md:w-[180px]"
                />
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-zinc-500">Contact Cater Cart</p>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                    Reach out to start planning your event, ask questions, or begin building a custom catering menu.
                  </p>
                </div>

                <div className="space-y-3 rounded-2xl bg-zinc-100 p-4 text-base text-zinc-700 md:text-lg">
                  <p>
                    <span className="font-semibold text-black">Phone:</span>{" "}
                    <a href="tel:15417283720" className="font-medium hover:opacity-70">
                      541-728-3720
                    </a>
                  </p>
                  <p>
                    <span className="font-semibold text-black">Email:</span>{" "}
                    <a href="mailto:thecatercart@gmail.com" className="font-medium hover:opacity-70">
                      thecatercart@gmail.com
                    </a>
                  </p>
                </div>

                <div className="space-y-3">
                  <a
                    href="tel:15417283720"
                    className="inline-flex w-full items-center justify-center rounded-full border border-black bg-white px-5 py-3 text-base font-semibold text-black transition hover:bg-zinc-100 md:text-lg"
                  >
                    Call Us
                  </a>

                  <a
                    href="mailto:thecatercart@gmail.com"
                    className="inline-flex w-full items-center justify-center rounded-full bg-black px-5 py-3 text-base font-semibold text-white transition hover:opacity-90 md:text-lg"
                  >
                    Email Us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
