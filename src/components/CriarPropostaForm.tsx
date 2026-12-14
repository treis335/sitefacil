"use client";

import { useState } from "react";

type Tipo = { id: string; nome: string; servicos: string[] };

export default function CriarPropostaForm({ tipos }: { tipos: Tipo[] }) {
  const [tipo, setTipo] = useState(tipos[0]?.id ?? "");
  const [nome, setNome] = useState("");
  const [cidade, setCidade] = useState("");
  const [telefone, setTelefone] = useState("");
  const [servicos, setServicos] = useState(tipos[0]?.servicos.join(", ") ?? "");
  const [descricao, setDescricao] = useState("");
  const [url, setUrl] = useState("");
  const [erro, setErro] = useState("");
  const [aCriar, setACriar] = useState(false);

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setACriar(true); setErro(""); setUrl("");
    try {
      const r = await fetch("/api/propostas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo, nome, cidade, telefone,
          servicos: servicos.split(/[;,\n]/).map((x) => x.trim()).filter(Boolean),
          descricao,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.erro || "Não foi possível criar a proposta.");
      setUrl(d.url);
    } catch (x) {
      setErro(x instanceof Error ? x.message : "Ocorreu um erro.");
    } finally { setACriar(false); }
  }

  return (
    <section className="prop-criar">
      <h2>Preparar uma demonstração</h2>
      <p>Crie um exemplo privado para apresentar a um potencial cliente. Use apenas informação pública ou fornecida com autorização e confirme os dados antes de enviar.</p>
      <form onSubmit={criar}>
        <label>Tipo de negócio<select value={tipo} onChange={(e) => { const t = tipos.find((x) => x.id === e.target.value); setTipo(e.target.value); setServicos(t?.servicos.join(", ") ?? ""); }}>{tipos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>
        <label>Nome do negócio<input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} required /></label>
        <div className="prop-form-grid">
          <label>Cidade<input value={cidade} onChange={(e) => setCidade(e.target.value)} maxLength={60} required /></label>
          <label>Telefone<input value={telefone} onChange={(e) => setTelefone(e.target.value)} maxLength={30} required /></label>
        </div>
        <label>Serviços (separados por vírgulas)<textarea value={servicos} onChange={(e) => setServicos(e.target.value)} maxLength={1000} rows={3} required /></label>
        <label>Descrição<textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={1000} rows={3} /></label>
        {erro && <p className="prop-erro" role="alert">{erro}</p>}
        <button className="btn" type="submit" disabled={aCriar}>{aCriar ? "A criar…" : "Criar demonstração privada"}</button>
      </form>
      {url && <div className="prop-link-criado"><strong>Demonstração criada</strong><a href={url} target="_blank" rel="noreferrer">{url}</a><p>O link expira automaticamente após 7 dias.</p></div>}
    </section>
  );
}
