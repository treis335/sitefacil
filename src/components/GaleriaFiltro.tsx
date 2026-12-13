"use client";
import { Children, isValidElement, useMemo, useState } from "react";
import PageHero from "./PageHero";

type Filtro = { id: string; nome: string };

export default function GaleriaFiltro({ titulo, sub, tipos, inicial, children }: { titulo: string; sub: string; tipos: Filtro[]; inicial: string; children: React.ReactNode }) {
  const [ativo, setAtivo] = useState(inicial);
  const [pesquisa, setPesquisa] = useState("");
  const cartoes = useMemo(() => Children.toArray(children).filter((child) => {
    if (!isValidElement(child)) return false;
    const props = child.props as { "data-grupos"?: string; "data-busca"?: string };
    const grupos = (props["data-grupos"] ?? "").split(/\\s+/);
    const correspondeGrupo = ativo === "todos" || grupos.includes(ativo);
    const correspondeTexto = (props["data-busca"] ?? "").toLocaleLowerCase("pt-PT").includes(pesquisa.trim().toLocaleLowerCase("pt-PT"));
    return correspondeGrupo && correspondeTexto;
  }), [children, ativo, pesquisa]);

  return (
    <>
      <PageHero titulo={titulo} sub={sub}>
        <div className="modelos-controlos">
          <label className="modelos-pesquisa">
            <span className="sr-only">Pesquisar atividade</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
            <input type="search" value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} placeholder="Que tipo de negócio tem?" />
            {pesquisa && <button type="button" className="limpar-pesquisa" onClick={() => setPesquisa("")} aria-label="Limpar pesquisa">×</button>}
          </label>
          <div className="chips-filtro" role="group" aria-label="Filtrar modelos por atividade">
            <button type="button" className={ativo === "todos" ? "on" : ""} aria-pressed={ativo === "todos"} onClick={() => setAtivo("todos")}>Todos</button>
            {tipos.map((t) => <button type="button" key={t.id} className={ativo === t.id ? "on" : ""} aria-pressed={ativo === t.id} onClick={() => setAtivo(t.id)}>{t.nome}</button>)}
          </div>
        </div>
      </PageHero>
      <section className="sec mod-corpo"><div className="wrap">
        <div className="modelos-resultado" aria-live="polite">{cartoes.length === 1 ? "1 atividade encontrada" : `${cartoes.length} atividades encontradas`}</div>
        {cartoes.length ? <div className="cartoes galeria">{cartoes}</div> : <div className="modelos-vazio"><strong>Não encontrámos essa atividade.</strong><p>Experimente outro termo ou veja todos os modelos.</p><button type="button" className="btn btn-sec" onClick={() => { setPesquisa(""); setAtivo("todos"); }}>Ver todos os modelos</button></div>}
      </div></section>
    </>
  );
}