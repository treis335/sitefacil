"use client";
import { useEffect, useRef } from "react";

// Animações de entrada dos sites: revela os blocos ao fazer scroll, barra de progresso,
// sombra no topo e parallax suave na foto. Sem JavaScript, o site aparece normalmente.
export default function Animacoes() {
  const ref = useRef<HTMLSpanElement>(null);
  const barra = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raiz = ref.current?.closest(".site") as HTMLElement | null;
    if (!raiz) return;
    const els = Array.from(raiz.querySelectorAll<HTMLElement>("[data-an]"));
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduz || typeof IntersectionObserver === "undefined") { els.forEach((e) => e.classList.add("in")); return; }

    raiz.classList.add("js-an");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((e) => io.observe(e));

    const topo = raiz.querySelector<HTMLElement>(".st-topo");
    const hero = raiz.querySelector<HTMLElement>(".st-hero");
    let tick = false;
    const aoScroll = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        barra.current?.style.setProperty("--sp", String(max > 0 ? Math.min(1, y / max) : 0));
        topo?.classList.toggle("st-scrolled", y > 8);
        if (hero && y < window.innerHeight * 1.2) hero.style.setProperty("--sy", String(Math.round(y * 0.18)));
      });
    };
    window.addEventListener("scroll", aoScroll, { passive: true });
    aoScroll();
    return () => { io.disconnect(); window.removeEventListener("scroll", aoScroll); raiz.classList.remove("js-an"); };
  }, []);

  return (<><span ref={ref} hidden /><div ref={barra} className="st-prog" aria-hidden /></>);
}
