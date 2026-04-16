import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";

import { UnderConstructionNotice } from "@/components/under-construction-notice";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const siteUrl = "https://thecatercart.com";
const siteDescription =
  "Cater Cart provides custom catering for weddings, private events, and corporate gatherings in Bend, Oregon. Fresh, locally-inspired menus tailored to your event.";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Caterer",
      "@id": `${siteUrl}/#business`,
      name: "Cater Cart",
      url: siteUrl,
      image: `${siteUrl}/assets/images/cater-cart-horizontal-clear.png`,
      logo: `${siteUrl}/assets/images/cater-cart-horizontal-clear.png`,
      description: siteDescription,
      telephone: "+1-541-728-3720",
      email: "thecatercart@gmail.com",
      priceRange: "$$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bend",
        addressRegion: "OR",
        addressCountry: "US",
      },
      areaServed: [
        { "@type": "City", name: "Bend" },
        { "@type": "AdministrativeArea", name: "Central Oregon" },
      ],
      sameAs: [siteUrl],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Cater Cart",
      description: siteDescription,
      publisher: {
        "@id": `${siteUrl}/#business`,
      },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Cater Cart",
  title: {
    default: "Cater Cart",
    template: "%s | Cater Cart",
  },
  description: siteDescription,
  keywords: [
    "catering Bend Oregon",
    "wedding catering Bend",
    "event catering Bend Oregon",
    "private chef Bend",
    "Central Oregon catering",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Cater Cart",
    title: "Cater Cart | Custom Catering in Bend, Oregon",
    description: siteDescription,
    locale: "en_US",
    images: [
      {
        url: "/assets/images/cater-cart-49.jpg",
        width: 1200,
        height: 630,
        alt: "Cater Cart event catering in Central Oregon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cater Cart | Custom Catering in Bend, Oregon",
    description: siteDescription,
    images: ["/assets/images/cater-cart-49.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "Catering",
  referrer: "origin-when-cross-origin",
  other: {
    "geo.region": "US-OR",
    "geo.placename": "Bend",
    ICBM: "44.0582, -121.3153",
  },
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
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <UnderConstructionNotice />
        {children}
      </body>
    </html>
  );
}
