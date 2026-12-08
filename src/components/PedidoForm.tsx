"use client";
import { useState } from "react";

export default function PedidoForm({ siteId }: { siteId: string }) {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [msg, setMsg] = useState("");
  const [erro, setErro] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(""); setAEnviar(true);
    try {
      const r = await fetch("/api/conta/pedido", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteId, texto }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro);
      setMsg("Pedido enviado. Tratamos disso e avisamos quando estiver feito."); setTexto(""); setAberto(false);
    } catch (x) { setErro((x as Error).message); }
    setAEnviar(false);
  }

  if (!aberto) return (<>{msg && <p className="nota ok">{msg}</p>}<button className="btn btn-sec btn-sm" onClick={() => { setAberto(true); setMsg(""); }}>Pedir uma alteração</button></>);
  return (
    <form className="form conta-pedido" onSubmit={enviar}>
      <label>O que quer alterar?<textarea required rows={4} maxLength={1000} placeholder="Ex.: mudar o horário para Seg-Sáb 9h-19h" value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="linha">
        <button className="btn btn-sm" disabled={aEnviar}>{aEnviar ? "A enviar..." : "Enviar pedido"}</button>
        <button type="button" className="btn btn-sec btn-sm" onClick={() => setAberto(false)}>Cancelar</button>
      </div>
    </form>
  );
}
