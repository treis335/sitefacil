"use client";
import { useState } from "react";

// Filtro por tipo de negócio: os cartões vêm do servidor e são mostrados/escondidos por CSS.
export default function GaleriaFiltro({ tipos, inicial, children }: { tipos: { id: string; nome: string }[]; inicial: string; children: React.ReactNode }) {
  const [ativo, setAtivo] = useState(inicial);
  return (
    <>
      <div className="chips-filtro" role="group" aria-label="Filtrar por tipo de negócio">
        <button type="button" className={ativo === "todos" ? "on" : ""} onClick={() => setAtivo("todos")}>Todos</button>
        {tipos.map((t) => (<button type="button" key={t.id} className={ativo === t.id ? "on" : ""} onClick={() => setAtivo(t.id)}>{t.nome}</button>))}
      </div>
      <div className="cartoes galeria">{children}</div>
      {tipos.some((t) => t.id === ativo) && <style>{`.galeria .cart-neg:not([data-tipo="${ativo}"]){display:none}`}</style>}
    </>
  );
}
