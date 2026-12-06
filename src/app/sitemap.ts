import type { MetadataRoute } from "next";
import { NEGOCIOS } from "@/lib/negocios";
import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/modelos`, priority: 0.9 },
    { url: `${SITE_URL}/parceiros`, priority: 0.5 },
    { url: `${SITE_URL}/termos`, priority: 0.2 },
    { url: `${SITE_URL}/privacidade`, priority: 0.2 },
    { url: `${SITE_URL}/cookies`, priority: 0.2 },
    ...NEGOCIOS.map((n) => ({ url: `${SITE_URL}/modelo/${n.id}`, priority: 0.8 })),
  ];
}
