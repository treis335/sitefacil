import type { MetadataRoute } from "next";
import { NEGOCIOS } from "@/lib/negocios";
import { SITE_URL } from "@/lib/config";
import { NICHOS } from "@/lib/nichos";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/modelos`, priority: 0.9 },
    { url: `${SITE_URL}/parceiros`, priority: 0.5 },
    { url: `${SITE_URL}/api`, priority: 0.5 },
    { url: `${SITE_URL}/ajuda`, priority: 0.7 },
    { url: `${SITE_URL}/termos`, priority: 0.2 },
    { url: `${SITE_URL}/privacidade`, priority: 0.2 },
    { url: `${SITE_URL}/cookies`, priority: 0.2 },
    ...NICHOS.map((n) => ({ url: `${SITE_URL}/sites-para/${n.slug}`, priority: 0.8 })),
    ...NEGOCIOS.map((n) => ({ url: `${SITE_URL}/modelo/${n.id}`, priority: 0.8 })),
  ];
}
