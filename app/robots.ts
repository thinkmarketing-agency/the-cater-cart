import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://thecatercart.com/sitemap.xml",
    host: "https://thecatercart.com",
  };
}
