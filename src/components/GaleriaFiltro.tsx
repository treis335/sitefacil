"use client";
import { useState } from "react";
import PageHero from "./PageHero";

// Cabeçalho com filtro por tipo de negócio + grelha. Os cartões vêm do servidor e são mostrados/escondidos por CSS.
export default function GaleriaFiltro({ titulo, sub, tipos, inicial, children }: { titulo: string; sub: string; tipos: { id: string; nome: string }[]; inicial: string; children: React.ReactNode }) {
  const [ativo, setAtivo] = useState(inicial);
  return (
    <>
      <PageHero titulo={titulo} sub={sub}>
        <div className="chips-filtro" role="group" aria-label="Filtrar por tipo de negócio">
          <button type="button" className={ativo === "todos" ? "on" : ""} onClick={() => setAtivo("todos")}>Todos</button>
          {tipos.map((t) => (<button type="button" key={t.id} className={ativo === t.id ? "on" : ""} onClick={() => setAtivo(t.id)}>{t.nome}</button>))}
        </div>
      </PageHero>
      <section className="sec mod-corpo"><div className="wrap"><div className="cartoes galeria">{children}</div></div></section>
      {tipos.some((t) => t.id === ativo) && <style>{`.galeria .cart-neg:not([data-grupos~="${ativo}"]){display:none}`}</style>}
    </>
  );
}
