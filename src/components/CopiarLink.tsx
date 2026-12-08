"use client";
import { useState } from "react";

export default function CopiarLink({ caminho }: { caminho: string }) {
  const [ok, setOk] = useState(false);
  const abs = () => (caminho.startsWith("http") ? caminho : window.location.origin + caminho);
  return (
    <>
      <button type="button" className="btn btn-sec btn-sm" onClick={async () => { try { await navigator.clipboard.writeText(abs()); setOk(true); setTimeout(() => setOk(false), 2000); } catch {} }}>{ok ? "Copiado" : "Copiar link"}</button>
      <button type="button" className="btn btn-sec btn-sm" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent("O meu site: " + abs())}`, "_blank", "noopener")}>Enviar por WhatsApp</button>
    </>
  );
}
