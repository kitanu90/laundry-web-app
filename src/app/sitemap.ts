import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { areas, services } from "@/lib/catalog";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, priority = 0.7) => ({ url: brand.siteUrl + p, lastModified: new Date(), priority });
  return [
    u("/", 1), u("/book/", 0.9), u("/services/", 0.9), u("/pricing/", 0.9), u("/track/", 0.5), u("/business/", 0.7),
    u("/faq/", 0.6), u("/about/", 0.5), u("/contact/", 0.6), u("/privacy/", 0.2),
    ...services.map((s) => u(`/services/${s.slug}/`, 0.8)),
    ...areas.map((a) => u(`/areas/${a.slug}/`, 0.9)),
  ];
}
