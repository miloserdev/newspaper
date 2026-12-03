import type { MetadataRoute } from "next";
import { absoluteUrl, siteBase } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = siteBase();
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    ...(base ? { sitemap: absoluteUrl("/sitemap.xml"), host: base } : {}),
  };
}
