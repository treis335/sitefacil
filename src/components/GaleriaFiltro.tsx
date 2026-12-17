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
  estilos,
  inicial,
  estiloInicial = "todos",
  children,
}: {
  titulo: string;
  sub: string;
  tipos: Filtro[];
  estilos: Filtro[];
  inicial: string;
  estiloInicial?: string;
  children: React.ReactNode;
}) {
  const [ativo, setAtivo] = useState(inicial);
  const [estiloAtivo, setEstiloAtivo] = useState(estiloInicial);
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
        "data-estilo"?: string;
      };
      const grupos = (props["data-grupos"] ?? "").split(/\s+/);
      const correspondeGrupo = ativo === "todos" || grupos.includes(ativo);
      const correspondeEstilo = estiloAtivo === "todos" || props["data-estilo"] === estiloAtivo;
      const correspondeTexto =
        !termo || normalizarPesquisa(props["data-busca"] ?? "").includes(termo);

      return correspondeGrupo && correspondeEstilo && correspondeTexto;
    });
  }, [todos, ativo, estiloAtivo, pesquisa]);

  const filtroAtivo = tipos.find((tipo) => tipo.id === ativo)?.nome;
  const nomeEstilo = estilos.find((estilo) => estilo.id === estiloAtivo)?.nome;
  const temFiltros = ativo !== "todos" || estiloAtivo !== "todos" || pesquisa.trim().length > 0;

  function limparFiltros() {
    setPesquisa("");
    setAtivo("todos");
    setEstiloAtivo("todos");
  }

  return (
    <>
      <PageHero titulo={titulo} sub={sub}>
        <div className="modelos-controlos">
          <label className="modelos-pesquisa" htmlFor="pesquisa-modelos">
            <span className="sr-only">Pesquisar atividade, serviço ou estilo</span>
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
              placeholder="Ex.: mecânico, unhas, canalização, editorial…"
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
          <div className="modelos-filtro-bloco">
            <span className="modelos-filtro-label">Atividade</span>
            <div className="chips-filtro" role="group" aria-label="Filtrar modelos por atividade">
              <button type="button" className={ativo === "todos" ? "on" : ""} aria-pressed={ativo === "todos"} onClick={() => setAtivo("todos")}>Todas</button>
              {tipos.map((tipo) => (
                <button type="button" key={tipo.id} className={ativo === tipo.id ? "on" : ""} aria-pressed={ativo === tipo.id} onClick={() => setAtivo(tipo.id)}>
                  {tipo.nome}
                </button>
              ))}
            </div>
          </div>
          <div className="modelos-filtro-bloco">
            <span className="modelos-filtro-label">Direção visual</span>
            <div className="chips-filtro modelos-estilos-filtro" role="group" aria-label="Filtrar modelos por estilo visual">
              <button type="button" className={estiloAtivo === "todos" ? "on" : ""} aria-pressed={estiloAtivo === "todos"} onClick={() => setEstiloAtivo("todos")}>Todos os estilos</button>
              {estilos.map((estilo) => (
                <button type="button" key={estilo.id} className={estiloAtivo === estilo.id ? "on" : ""} aria-pressed={estiloAtivo === estilo.id} onClick={() => setEstiloAtivo(estilo.id)}>
                  {estilo.nome}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PageHero>

      <section className="sec mod-corpo">
        <div className="wrap">
          <div className="modelos-resultado">
            <span role="status" aria-live="polite" aria-atomic="true">
              {cartoes.length} {cartoes.length === 1 ? "modelo encontrado" : "modelos encontrados"}
            </span>
            {temFiltros && (
              <span className="modelos-filtro-resumo">
                {filtroAtivo ? ` · ${filtroAtivo}` : ""}
                {nomeEstilo ? ` · ${nomeEstilo}` : ""}
                {pesquisa.trim() ? ` · “${pesquisa.trim()}”` : ""}
                {" "}
                <button type="button" onClick={limparFiltros} className="modelos-limpar">Limpar filtros</button>
              </span>
            )}
          </div>

          <div id="modelos-resultados">
            {cartoes.length > 0 ? (
              <div className="cartoes galeria">{cartoes}</div>
            ) : (
              <div className="modelos-vazio">
                <strong>Não encontrámos modelos com estes critérios.</strong>
                <p>Experimente outra pesquisa ou combine uma atividade com outro estilo visual.</p>
                <button type="button" className="btn btn-sec" onClick={limparFiltros}>Ver todos os modelos</button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
