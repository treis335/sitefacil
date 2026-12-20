"use client";

import { useState } from "react";

export default function PartilharModelo({ negocio }: { negocio: string }) {
  const [estado, setEstado] = useState("");

  async function partilhar() {
    const url = window.location.href;
    const dados = {
      title: `Modelo de ${negocio} | SiteFácil`,
      text: `Veja esta proposta visual para ${negocio}.`,
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(dados);
        setEstado("Partilha aberta.");
        return;
      } catch (erro) {
        if (erro instanceof DOMException && erro.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setEstado("Ligação copiada.");
    } catch {
      setEstado("Não foi possível copiar. Pode copiar o endereço do navegador.");
    }
  }

  return (
    <div className="partilhar-modelo">
      <button type="button" className="btn btn-sec" onClick={partilhar}>
        Partilhar
      </button>
      <span role="status" aria-live="polite">{estado}</span>
    </div>
  );
}
