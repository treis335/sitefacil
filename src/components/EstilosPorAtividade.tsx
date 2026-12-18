"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Miniatura from "./Miniatura";
import { getModeloDestaque } from "@/lib/negocios";

type Tipo = { id: string; nome: string; termos?: readonly string[] };
type Estilo = { id: string; nome: string; desc: string };

const normalizar = (valor: string) =>
  valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();

const ALIASES_PESQUISA: Record<string, string[]> = {
  lavandaria: ["lavagem", "roupa", "engomadoria", "limpeza a seco"],
  construcao: ["obras", "remodelações", "empreiteiro", "pedreiro", "pladur"],
  mecanico: ["oficina", "automóvel", "carros", "reparação auto", "revisão"],
  pintor: ["pinturas", "pintura", "paredes", "fachadas", "pintura de casas"],
  cabeleireiro: ["salão", "cabelo", "cabeleireira", "cortes", "coloração"],
  canalizador: ["canalização", "canos", "fugas", "desentupimentos", "picheleiro"],
  eletricista: ["eletricidade", "instalações elétricas", "avarias", "quadros elétricos"],
  restaurante: ["comida", "refeições", "ementa", "takeaway", "tasca", "cozinha"],
  jardinagem: ["jardineiro", "jardins", "relva", "podas", "paisagismo"],
  limpezas: ["limpeza", "empregada de limpeza", "escritórios", "casas"],
  barbearia: ["barbeiro", "barba", "corte masculino"],
  estetica: ["beleza", "unhas", "depilação", "tratamentos"],
  personal: ["personal trainer", "ginásio", "treino", "fitness"],
  imobiliaria: ["imóveis", "casas", "apartamentos", "mediação imobiliária"],
  fotografia: ["fotógrafo", "fotógrafa", "sessões", "casamentos", "fotografias"],
  pastelaria: ["bolos", "doces", "pastéis", "confeitaria", "padaria"],
  "vendas-diretas": ["catálogo", "revenda", "produtos", "vendedora", "vendedor"],
};

function correspondePesquisa(tipo: Tipo, pesquisa: string) {
  const indice = normalizar([tipo.nome, ...(ALIASES_PESQUISA[tipo.id] ?? []), ...(tipo.termos ?? [])].join(" "));
  return normalizar(pesquisa).split(/\s+/).filter(Boolean).every((termo) => indice.includes(termo));
}

export default function EstilosPorAtividade({
  tipos,
  estilos,
  modelosPorAtividade,
}: {
  tipos: Tipo[];
  estilos: readonly Estilo[];
  modelosPorAtividade: Record<string, readonly string[]>;
}) {
  const [pesquisa, setPesquisa] = useState("");
  const atividades = useMemo(
    () => tipos.filter((tipo) => correspondePesquisa(tipo, pesquisa)),
    [tipos, pesquisa],
  );
  const totalModelos = atividades.reduce(
    (total, tipo) => total + (modelosPorAtividade[tipo.id]?.length ?? 0),
    0,
  );

  return (
    <section className="sec l-escuro modelos-estilos modelos-vitrine" aria-labelledby="modelos-estilos-titulo">
      <div className="wrap">
        <div className="modelos-estilos-intro">
          <span className="modelos-kicker">{tipos.length} atividades · vários estilos por negócio</span>
          <h2 id="modelos-estilos-titulo">Encontre o visual certo para o seu negócio.</h2>
          <p>Veja as atividades logo à partida e compare as propostas visuais sem abrir categorias nem expandir listas. Cada negócio tem os seus próprios modelos.</p>
        </div>

        <label className="modelos-pesquisa-wrap">
          <span>Pesquisar negócio ou serviço</span>
          <input
            className="modelos-pesquisa"
            type="search"
            value={pesquisa}
            onChange={(event) => setPesquisa(event.target.value)}
            placeholder="Ex.: mecânico, engomadoria, take-away..."
            aria-label="Pesquisar negócio ou serviço"
          />
        </label>

        <p className="modelos-resultados" role="status" aria-live="polite">
          {atividades.length} {atividades.length === 1 ? "negócio" : "negócios"} · {totalModelos} {totalModelos === 1 ? "modelo" : "modelos"} visíveis
          {pesquisa && <button type="button" onClick={() => setPesquisa("")}>Limpar pesquisa</button>}
        </p>

        {atividades.length ? (
          <div className="modelos-negocios-grelha">
            {atividades.map((tipo) => {
              const estilosDoTipo = estilos.filter((estilo) => modelosPorAtividade[tipo.id]?.includes(estilo.id));
              return (
                <section className="modelos-negocio-bloco" key={tipo.id} id={`negocio-${tipo.id}`} aria-labelledby={`titulo-${tipo.id}`}>
                  <header className="modelos-negocio-cabecalho">
                    <div>
                      <span className="modelos-negocio-supra">WEBSITE PARA</span>
                      <h3 id={`titulo-${tipo.id}`}>{tipo.nome}</h3>
                    </div>
                    <span className="modelos-negocio-contagem">{estilosDoTipo.length} estilos</span>
                  </header>
                  <div className="modelos-negocio-estilos">
                    {estilosDoTipo.map((estilo, index) => {
                      const destaque = getModeloDestaque(tipo.id, estilo.id);
                      return (
                        <Link
                          key={estilo.id}
                          href={`/modelo/${tipo.id}?estilo=${estilo.id}`}
                          className="modelos-estilo-card modelos-estilo-card-compacto"
                          aria-label={`Ver ${destaque?.nome ?? estilo.nome} para ${tipo.nome}`}
                        >
                          <div className="modelos-estilo-preview">
                            <div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização</span></div>
                            <Miniatura tipoId={tipo.id} estilo={estilo.id} />
                          </div>
                          <div className="modelos-estilo-card-copy">
                            <span className="modelos-estilo-meta">{estilo.nome}</span>
                            <strong>{destaque?.nome ?? estilo.nome}</strong>
                            <b>Ver modelo <i aria-hidden="true">↗</i></b>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="modelos-sem-resultados" role="status">
            <strong>Não encontrámos esse negócio ou serviço.</strong>
            <p>Experimente outra palavra ou volte a ver todos os negócios.</p>
            <button type="button" onClick={() => setPesquisa("")}>Ver todos os negócios</button>
          </div>
        )}
      </div>
    </section>
  );
}
