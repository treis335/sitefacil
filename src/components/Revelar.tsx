"use client";
import { useEffect, useRef } from "react";

// Faz o conteúdo aparecer suavemente ao entrar no ecrã.
export default function Revelar({ children, atraso = 0, className = "" }: { children: React.ReactNode; atraso?: number; className?: string }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("vis"); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={r} className={`rev ${className}`} style={{ transitionDelay: `${atraso}ms` }}>{children}</div>;
}
