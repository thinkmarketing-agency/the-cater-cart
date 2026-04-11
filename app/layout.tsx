import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Cater Cart",
    template: "%s | Cater Cart",
  },
  description: "Custom catering services based in Bend, Oregon.",
  icons: {
    icon: "/assets/images/cater-cart-icon-grey-clear.png",
    apple: "/assets/images/cater-cart-icon-grey-clear.png",
    shortcut: "/assets/images/cater-cart-icon-grey-clear.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${cormorant.variable} bg-black text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
