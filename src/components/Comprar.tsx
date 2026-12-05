"use client";
import { useState } from "react";
import Link from "next/link";
import { getTipo } from "@/lib/negocios";
import { PRECO, siteUrl } from "@/lib/config";
import SiteView from "./SiteView";

export default function Comprar({ tipoId }: { tipoId: string }) {
  const tipo = getTipo(tipoId)!;
  const [passo, setPasso] = useState<"form" | "ver">("form");
  const [f, setF] = useState({ nome: "", cidade: "", telefone: "", email: "", morada: "", horario: "", servicos: tipo.servicos.join("\n") });
  const [erro, setErro] = useState("");
  const [aCriar, setACriar] = useState(false);
  const [feito, setFeito] = useState<string | null>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const dados = {
    tipo: tipo.id, ...f,
    descricao: tipo.demo.descricao,
    servicos: f.servicos.split("\n").map((s) => s.trim()).filter(Boolean),
  };

  async function comprar() {
    setErro(""); setACriar(true);
    try {
      const r = await fetch("/api/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.erro);
      setFeito(siteUrl(d.slug));
    } catch (e) {
      setErro((e as Error).message || "Não foi possível criar o site. Tente outra vez.");
    }
    setACriar(false);
  }

  if (passo === "ver")
    return (
      <>
        <div className="moldura"><SiteView data={dados} preview /></div>
        <div className="barra-compra">
          <button className="btn btn-sec" onClick={() => setPasso("form")}>Corrigir dados</button>
          <button className="btn" onClick={comprar} disabled={aCriar}>{aCriar ? "A criar…" : `Comprar · ${PRECO} €`}</button>
        </div>
        {erro && <p className="erro aviso-fixo">{erro}</p>}
        {feito && (
          <div className="modal-fundo">
            <div className="modal" role="dialog" aria-modal="true">
              <h2>Pagamento de teste concluído</h2>
              <p>Nenhum valor foi cobrado. O seu site já está criado.</p>
              <a className="btn" href={feito}>Ver o meu site</a>
              <p className="nota">Endereço: {feito}</p>
            </div>
          </div>
        )}
      </>
    );

  return (
    <main className="app">
      <h1>Dados do seu negócio</h1>
      <form className="form" onSubmit={(e) => { e.preventDefault(); setPasso("ver"); }}>
        <label>Nome do negócio<input required value={f.nome} onChange={set("nome")} /></label>
        <label>Cidade<input required value={f.cidade} onChange={set("cidade")} /></label>
        <label>Telefone<input required type="tel" value={f.telefone} onChange={set("telefone")} /></label>
        <label>Email<input required type="email" value={f.email} onChange={set("email")} /></label>
        <label>Morada<input value={f.morada} onChange={set("morada")} /></label>
        <label>Horário<input placeholder="Seg-Sex 9h-18h" value={f.horario} onChange={set("horario")} /></label>
        <label>Serviços (um por linha)<textarea rows={6} value={f.servicos} onChange={set("servicos")} /></label>
        <div className="linha">
          <Link className="btn btn-sec" href={`/modelo/${tipo.id}`}>Voltar</Link>
          <button className="btn">Ver o meu site</button>
        </div>
      </form>
    </main>
  );
}
