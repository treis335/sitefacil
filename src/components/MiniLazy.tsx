"use client";
import { useEffect, useRef, useState } from "react";

// Só monta cada website quando a miniatura se aproxima do viewport.
// Evita criar 17 árvores completas de templates logo ao abrir a galeria.
export default function MiniLazy({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ligada, setLigada] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Desktop previews are visible as real website showcases; mount them immediately so
    // the landscape frame never appears empty while waiting for an observer callback.
    if (window.matchMedia("(min-width: 761px)").matches) {
      setLigada(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setLigada(true);
      return;
    }

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLigada(true);
        io.disconnect();
      }
    }, { rootMargin: "300px" });

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`mini${ligada ? " foto-on" : " mini-loading"}${className ? " " + className : ""}`} aria-hidden="true" aria-busy={!ligada}>
      {ligada ? children : null}
    </div>
  );
}
