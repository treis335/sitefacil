"use client";
import { useState } from "react";

// Abre o pagamento no Stripe. "pagar" = site por pagar; "renovar" = mais 12 meses. O servidor decide o preço e confirma que o site é da pessoa.
export default function BotaoPagar({ siteId, modo, rotulo, pequeno = true, secundario = false }: { siteId: string; modo: "pagar" | "renovar"; rotulo: string; pequeno?: boolean; secundario?: boolean }) {
  const [a, setA] = useState(false);
  const [erro, setErro] = useState("");
  async function ir() {
    setErro(""); setA(true);
    try {
      const r = await fetch(modo === "pagar" ? "/api/stripe/checkout" : "/api/stripe/renovar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.url) throw new Error((d.erro || "Não foi possível abrir o pagamento. Tente outra vez.") + (d.codigo ? ` (código: ${d.codigo})` : ""));
      window.location.assign(d.url);
    } catch (e) { setErro((e as Error).message); setA(false); }
  }
  return (
    <span className="pagar">
      <button type="button" className={`btn${pequeno ? " btn-sm" : ""}${secundario ? " btn-sec" : ""}`} onClick={ir} disabled={a}>{a ? "A abrir o pagamento…" : rotulo}</button>
      {erro && <b className="erro" role="alert">{erro}</b>}
    </span>
  );
}
