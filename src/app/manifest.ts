import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return { name: brand.name, short_name: brand.shortName, start_url: "/account/", display: "standalone", background_color: brand.colors.foam, theme_color: brand.colors.cobalt, icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
