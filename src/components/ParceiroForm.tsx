"use client";
import { useState } from "react";

export default function ParceiroForm() {
  const [f, setF] = useState({ nome: "", email: "", telefone: "", canal: "" });
  const [estado, setEstado] = useState<"" | "a" | "ok">("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setErro(""); setEstado("a");
    const r = await fetch("/api/parceiros", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, consent: ok }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok) setEstado("ok"); else { setErro(d.erro ?? "Erro. Tente outra vez."); setEstado(""); }
  }

  if (estado === "ok") return <div className="parc-ok"><h3>Obrigado!</h3><p>Recebemos o seu contacto. Avisamos assim que o programa abrir.</p></div>;
  return (
    <form className="form" onSubmit={enviar}>
      <label>Nome<input required value={f.nome} onChange={set("nome")} autoComplete="name" /></label>
      <label>Email<input required type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
      <label>Telefone <small>(opcional)</small><input type="tel" value={f.telefone} onChange={set("telefone")} autoComplete="tel" /></label>
      <label>Onde pensa divulgar? <small>(opcional)</small><textarea rows={3} placeholder="Instagram, grupo de Facebook, clientes, WhatsApp…" value={f.canal} onChange={set("canal")} /></label>
      <label className="check-linha"><input type="checkbox" required checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>Aceito ser contactado sobre o programa de parceiros e li a <a href="/privacidade" target="_blank">Política de Privacidade</a>.</span></label>
      {erro && <p className="erro">{erro}</p>}
      <button className="btn btn-grande" disabled={estado === "a"}>{estado === "a" ? "A enviar…" : "Quero ser parceiro"}</button>
    </form>
  );
}
