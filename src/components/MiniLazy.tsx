"use client";
import { useEffect, useRef, useState } from "react";

// Moldura da miniatura: as fotos só começam a descarregar quando a miniatura está perto de aparecer no ecrã.
export default function MiniLazy({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ligada, setLigada] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setLigada(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLigada(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`mini${ligada ? " foto-on" : ""}${className ? " " + className : ""}`} aria-hidden>{children}</div>;
}
