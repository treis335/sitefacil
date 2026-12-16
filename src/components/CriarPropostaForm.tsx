"use client";

import { useState } from "react";

type Tipo = { id: string; nome: string; servicos: string[] };
type Parceiro = { codigoRef: string; nome: string };

export default function CriarPropostaForm({ tipos, parceiros = [] }: { tipos: Tipo[]; parceiros?: Parceiro[] }) {
  const [tipo, setTipo] = useState(tipos[0]?.id ?? "");
  const [nome, setNome] = useState("");
  const [cidade, setCidade] = useState("");
  const [telefone, setTelefone] = useState("");
  const [servicos, setServicos] = useState(tipos[0]?.servicos.join(", ") ?? "");
  const [descricao, setDescricao] = useState("");
  const [parceiroRef, setParceiroRef] = useState("");
  const [url, setUrl] = useState("");
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [aCriar, setACriar] = useState(false);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setACriar(true); setErro(""); setUrl(""); setCopiado(false);
    try {
      const r = await fetch("/api/propostas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo, nome, cidade, telefone,
          servicos: servicos.split(/[;,\n]/).map((x) => x.trim()).filter(Boolean),
          descricao,
          ...(parceiroRef ? { parceiroRef } : {}),
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erro || "Não foi possível criar a proposta.");
      setUrl(d.url);
    } catch (x) {
      setErro(x instanceof Error ? x.message : "Ocorreu um erro.");
    } finally { setACriar(false); }
  }

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
    } catch {
      setErro("Não foi possível copiar automaticamente. Selecione e copie o link apresentado.");
    }
  }

  return (
    <section className="prop-criar">
      <h2>Preparar uma proposta</h2>
      <p>Preencha os dados essenciais para gerar uma demonstração privada. Pode rever o site antes de partilhar o link com o potencial cliente.</p>
      <form onSubmit={criar}>
        <label>Tipo de negócio<select value={tipo} onChange={(e) => { const t = tipos.find((x) => x.id === e.target.value); setTipo(e.target.value); setServicos(t?.servicos.join(", ") ?? ""); }}>{tipos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>
        <label>Nome do negócio<input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} required /></label>
        <div className="prop-form-grid">
          <label>Cidade<input value={cidade} onChange={(e) => setCidade(e.target.value)} maxLength={60} required /></label>
          <label>Telefone<input value={telefone} onChange={(e) => setTelefone(e.target.value)} maxLength={30} required /></label>
        </div>
        <label>Serviços (separados por vírgulas)<textarea value={servicos} onChange={(e) => setServicos(e.target.value)} maxLength={1000} rows={3} required /></label>
        <label>Descrição (opcional)<textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={1000} rows={3} /></label>
        {parceiros.length > 0 && <label>Atribuir a parceiro (opcional)<select value={parceiroRef} onChange={(e) => setParceiroRef(e.target.value)}><option value="">Proposta direta — sem parceiro</option>{parceiros.map((p) => <option key={p.codigoRef} value={p.codigoRef}>{p.nome} · {p.codigoRef}</option>)}</select></label>}
        {erro && <p className="prop-erro" role="alert">{erro}</p>}
        <button className="btn" type="submit" disabled={aCriar}>{aCriar ? "A criar proposta…" : "Gerar link da proposta"}</button>
      </form>
      {url && <div className="prop-link-criado" aria-live="polite">
        <strong>Proposta criada com sucesso</strong>
        <a href={url} target="_blank" rel="noreferrer">{url}</a>
        <div className="linha">
          <button className="btn btn-sec btn-sm" type="button" onClick={copiarLink}>{copiado ? "Link copiado" : "Copiar link"}</button>
          <a className="btn btn-sm" href={`https://wa.me/?text=${encodeURIComponent(`Veja a proposta de website que preparei para o seu negócio: ${url}`)}`} target="_blank" rel="noreferrer">Enviar por WhatsApp</a>
        </div>
        <p>Link privado · válido durante 7 dias. Abra a pré-visualização para confirmar os dados antes de enviar.</p>
      </div>}
    </section>
  );
}
