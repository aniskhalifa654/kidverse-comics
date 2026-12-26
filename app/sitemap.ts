import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";
import { SITEMAP_PATHS } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((path) => ({
    url: `${SITE.url}${path}`,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : path.startsWith("/privacy") || path.startsWith("/terms") ? 0.3 : 0.8,
  }));
}
