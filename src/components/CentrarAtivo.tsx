"use client";
import { useEffect, useRef } from "react";

// Faz deslizar a lista até ao botão ativo (útil no telemóvel, onde nem todos os estilos cabem).
export default function CentrarAtivo({ children, className, ...resto }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const on = el?.querySelector<HTMLElement>("a.on, [aria-current='true']");
    if (el && on) el.scrollTo({ left: on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2, behavior: "auto" });
  });
  return <div ref={ref} className={className} {...resto}>{children}</div>;
}
