import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kirameki.vercel.app";
  return [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: baseUrl + "/catalog", changeFrequency: "daily", priority: 0.9 },
    { url: baseUrl + "/schedule", changeFrequency: "daily", priority: 0.7 },
    { url: baseUrl + "/my-list", changeFrequency: "weekly", priority: 0.3 },
  ];
}
