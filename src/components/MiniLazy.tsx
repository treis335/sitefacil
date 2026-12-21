"use client";
import { useEffect, useRef, useState } from "react";

// Monta apenas os websites prioritários e os previews que se aproximam do viewport.
// Na galeria desktop, as duas primeiras montras aparecem de imediato; as restantes
// entram progressivamente para evitar criar 17 árvores completas ao abrir a página.
export default function MiniLazy({ children, className = "", priority = false }: { children: React.ReactNode; className?: string; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ligada, setLigada] = useState(priority);

  useEffect(() => {
    if (priority) {
      setLigada(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setLigada(true);
      return;
    }

    const desktop = window.matchMedia("(min-width: 761px)").matches;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLigada(true);
        io.disconnect();
      }
    }, { rootMargin: desktop ? "650px" : "300px" });

    io.observe(el);
    return () => io.disconnect();
  }, [priority]);

  return (
    <div ref={ref} className={`mini${ligada ? " foto-on" : " mini-loading"}${className ? " " + className : ""}`} aria-hidden="true" aria-busy={!ligada}>
      {ligada ? children : null}
    </div>
  );
}
