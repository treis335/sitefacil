"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const LIMITE_PEDIDO = 1000;

export default function PedidoNovo({ sites }: { sites: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const pedido = texto.trim();
    if (!siteId || !pedido || aEnviar) return;
    setErro("");
    setOk(false);
    setAEnviar(true);
    try {
      const r = await fetch("/api/conta/pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, texto: pedido }),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok) {
        throw new Error(typeof d?.erro === "string" && d.erro.trim()
          ? d.erro
          : "Não foi possível enviar o pedido. Tente novamente.");
      }
      setTexto("");
      setOk(true);
      router.refresh();
    } catch (x) {
      setErro(x instanceof Error && x.message ? x.message : "Não foi possível enviar o pedido. Tente novamente.");
    } finally {
      setAEnviar(false);
    }
  }

  if (sites.length === 0) return null;
  const restantes = LIMITE_PEDIDO - texto.length;

  return (
    <form className="form pcard" onSubmit={enviar}>
      <h3>Novo pedido de alteração</h3>
      {sites.length > 1 && (
        <label>Site
          <select value={siteId} onChange={(e) => setSiteId(e.target.value)}>
            {sites.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
        </label>
      )}
      <label htmlFor="pedido-novo-texto">O que quer alterar?</label>
      <textarea
        id="pedido-novo-texto"
        required
        rows={4}
        maxLength={LIMITE_PEDIDO}
        aria-describedby="pedido-novo-ajuda"
        placeholder="Ex.: mudar o horário para Seg-Sáb 9h-19h"
        value={texto}
        onChange={(e) => { setTexto(e.target.value); setErro(""); setOk(false); }}
      />
      <p id="pedido-novo-ajuda" className="nota" aria-live="polite">
        {texto.length} / {LIMITE_PEDIDO} caracteres{restantes <= 100 ? ` · ${restantes} restantes` : ""}
      </p>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {ok && <p className="nota ok" role="status">Pedido enviado. Tratamos disso e avisamos quando estiver feito.</p>}
      <button className="btn btn-sm" disabled={aEnviar || !siteId || !texto.trim()}>
        {aEnviar ? "A enviar..." : "Enviar pedido"}
      </button>
    </form>
  );
}
