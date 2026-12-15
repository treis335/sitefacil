"use client";

import { Children, isValidElement, useMemo, useState } from "react";
import PageHero from "./PageHero";

type Filtro = { id: string; nome: string };

function normalizarPesquisa(valor: string) {
  return valor
    .trim()
    .toLocaleLowerCase("pt-PT")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function GaleriaFiltro({
  titulo,
  sub,
  tipos,
  inicial,
  children,
}: {
  titulo: string;
  sub: string;
  tipos: Filtro[];
  inicial: string;
  children: React.ReactNode;
}) {
  const [ativo, setAtivo] = useState(inicial);
  const [pesquisa, setPesquisa] = useState("");

  const todos = useMemo(
    () => Children.toArray(children).filter(isValidElement),
    [children],
  );

  const cartoes = useMemo(() => {
    const termo = normalizarPesquisa(pesquisa);

    return todos.filter((child) => {
      const props = child.props as {
        "data-grupos"?: string;
        "data-busca"?: string;
      };
      const grupos = (props["data-grupos"] ?? "").split(/\s+/);
      const correspondeGrupo = ativo === "todos" || grupos.includes(ativo);
      const correspondeTexto =
        !termo || normalizarPesquisa(props["data-busca"] ?? "").includes(termo);

      return correspondeGrupo && correspondeTexto;
    });
  }, [todos, ativo, pesquisa]);

  const filtroAtivo = tipos.find((tipo) => tipo.id === ativo)?.nome;
  const temFiltros = ativo !== "todos" || pesquisa.trim().length > 0;

  function limparFiltros() {
    setPesquisa("");
    setAtivo("todos");
  }

  return (
    <>
      <PageHero titulo={titulo} sub={sub}>
        <div className="modelos-controlos">
          <label className="modelos-pesquisa" htmlFor="pesquisa-modelos">
            <span className="sr-only">Pesquisar atividade ou serviço</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
            <input
              id="pesquisa-modelos"
              type="search"
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setPesquisa("");
              }}
              placeholder="Ex.: mecânico, unhas, canalização…"
              autoComplete="off"
              aria-controls="modelos-resultados"
              aria-describedby="modelos-ajuda"
            />
            {pesquisa && (
              <button
                type="button"
                className="limpar-pesquisa"
                onClick={() => setPesquisa("")}
                aria-label="Limpar pesquisa"
              >
                ×
              </button>
            )}
          </label>
          <span id="modelos-ajuda" className="sr-only">
            A pesquisa não distingue maiúsculas nem acentos. Prima Escape para limpar.
          </span>
          <div
            className="chips-filtro"
            role="group"
            aria-label="Filtrar modelos por atividade"
          >
            <button
              type="button"
              className={ativo === "todos" ? "on" : ""}
              aria-pressed={ativo === "todos"}
              onClick={() => setAtivo("todos")}
            >
              Todos
            </button>
            {tipos.map((tipo) => (
              <button
                type="button"
                key={tipo.id}
                className={ativo === tipo.id ? "on" : ""}
                aria-pressed={ativo === tipo.id}
                onClick={() => setAtivo(tipo.id)}
              >
                {tipo.nome}
              </button>
            ))}
          </div>
        </div>
      </PageHero>

      <section className="sec mod-corpo">
        <div className="wrap">
          <div className="modelos-resultado">
            <span role="status" aria-live="polite" aria-atomic="true">
              {cartoes.length} {cartoes.length === 1 ? "atividade encontrada" : "atividades encontradas"}
            </span>
            {temFiltros && (
              <span className="modelos-filtro-resumo">
                {filtroAtivo ? ` · ${filtroAtivo}` : ""}
                {pesquisa.trim() ? ` · “${pesquisa.trim()}”` : ""}
                {" "}
                <button
                  type="button"
                  onClick={limparFiltros}
                  style={{ border: 0, background: "transparent", color: "inherit", textDecoration: "underline", cursor: "pointer", font: "inherit", padding: 0 }}
                >
                  Limpar filtros
                </button>
              </span>
            )}
          </div>

          <div id="modelos-resultados">
            {cartoes.length > 0 ? (
              <div className="cartoes galeria">{cartoes}</div>
            ) : (
              <div className="modelos-vazio">
                <strong>Não encontrámos essa atividade.</strong>
                <p>
                  Experimente pesquisar por outra palavra ou escolha uma das
                  categorias disponíveis.
                </p>
                <button
                  type="button"
                  className="btn btn-sec"
                  onClick={limparFiltros}
                >
                  Ver todos os modelos
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
