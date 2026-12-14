"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReclamarProposta({ token, autenticado }: { token: string; autenticado: boolean }) {
  const router = useRouter();
  const [aceito, setAceito] = useState(false);
  const [imediato, setImediato] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState("");

  async function reclamar() {
    if (!autenticado) {
      router.push(`/entrar?next=${encodeURIComponent(`/proposta/${token}`)}`);
      return;
    }
    if (!aceito || !imediato || aEnviar) return;
    setAEnviar(true);
    setErro("");
    try {
      const r = await fetch(`/api/propostas/${token}/reclamar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aceito, pedidoImediato: imediato }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erro || "Não foi possível reclamar esta proposta.");
      router.push(`/conta/sites/${d.siteId}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Ocorreu um erro. Tente novamente.");
      setAEnviar(false);
    }
  }

  return (
    <section className="prop-reclamar">
      <h2>Quer ficar com este site?</h2>
      <p>Ao continuar, o site será associado à sua conta e ficará guardado para finalizar a compra. Só ficará online depois do pagamento.</p>
      <label><input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} /> Li e aceito os <a href="/termos" target="_blank" rel="noreferrer">Termos</a> e a <a href="/privacidade" target="_blank" rel="noreferrer">Política de Privacidade</a>.</label>
      <label><input type="checkbox" checked={imediato} onChange={(e) => setImediato(e.target.checked)} /> Solicito o início imediato da preparação do serviço e reconheço as condições aplicáveis.</label>
      {erro && <p role="alert" className="prop-erro">{erro}</p>}
      <button type="button" className="btn" disabled={!aceito || !imediato || aEnviar} onClick={reclamar}>
        {aEnviar ? "A preparar o seu site…" : autenticado ? "Quero este site" : "Entrar para reclamar"}
      </button>
    </section>
  );
}
