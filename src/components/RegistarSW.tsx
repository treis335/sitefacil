"use client";
import { useEffect } from "react";

// Regista o service worker só no SiteFácil (nunca nos sites dos clientes) e só em produção.
export default function RegistarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const raiz = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";
    const h = location.hostname;
    const subdominioDeCliente = !!raiz && h !== raiz && h !== "www." + raiz && h.endsWith("." + raiz);
    if (subdominioDeCliente || location.pathname.startsWith("/s/") || location.pathname.startsWith("/embed/")) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}
