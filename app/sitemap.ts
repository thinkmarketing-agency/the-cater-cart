import type { MetadataRoute } from "next";
import { sampleMenus } from "@/data/menus";

const siteUrl = "https://thecatercart.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/gallery`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/build-menu`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/menus`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...sampleMenus.map(({ slug }) => ({ url: `${siteUrl}/menus/${slug}` })),
  ];
}
