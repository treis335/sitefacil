"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PedidoNovo({ sites }: { sites: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(""); setOk(false); setAEnviar(true);
    try {
      const r = await fetch("/api/conta/pedido", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, texto }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro);
      setTexto(""); setOk(true); router.refresh();
    } catch (x) { setErro((x as Error).message); }
    setAEnviar(false);
  }
  if (sites.length === 0) return null;
  return (
    <form className="form pcard" onSubmit={enviar}>
      <h3>Novo pedido de alteração</h3>
      {sites.length > 1 && (<label>Site<select value={siteId} onChange={(e) => setSiteId(e.target.value)}>{sites.map((s) => (<option key={s.id} value={s.id}>{s.nome}</option>))}</select></label>)}
      <label>O que quer alterar?<textarea required rows={4} maxLength={1000} placeholder="Ex.: mudar o horário para Seg-Sáb 9h-19h" value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {ok && <p className="nota ok">Pedido enviado. Tratamos disso e avisamos quando estiver feito.</p>}
      <button className="btn btn-sm" disabled={aEnviar}>{aEnviar ? "A enviar..." : "Enviar pedido"}</button>
    </form>
  );
}
