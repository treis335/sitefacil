import type { MetadataRoute } from "next";
import { MARCA } from "@/lib/config";

// A app abre na conta (quem não tem sessão é levado para a entrada).
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/conta",
    name: `${MARCA}: sites para negócios locais`,
    short_name: MARCA,
    description: "Crie e gira o site do seu negócio: textos, fotos, cores, compras e renovação.",
    lang: "pt-PT",
    start_url: "/conta?origem=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0F2A43",
    theme_color: "#0F2A43",
    categories: ["business", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Os meus sites", short_name: "Sites", url: "/conta/sites", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Compras", short_name: "Compras", url: "/conta/compras", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
    ],
  };
}
