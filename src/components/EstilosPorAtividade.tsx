"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Miniatura from "./Miniatura";
import { getModeloDestaque } from "@/lib/negocios";

type Tipo = { id: string; nome: string; termos?: readonly string[] };
type Estilo = { id: string; nome: string; desc: string };

const normalizar = (valor: string) =>
  valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();

// Termos que um cliente pode usar para descrever a atividade, mesmo sem saber o nome do setor.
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

const correspondePesquisa = (tipo: Tipo, pesquisa: string) => {
  const indice = normalizar([
    tipo.nome,
    ...(ALIASES_PESQUISA[tipo.id] ?? []),
    ...(tipo.termos ?? []),
  ].join(" "));
  const termos = normalizar(pesquisa).split(/\s+/).filter(Boolean);
  return termos.every((termo) => indice.includes(termo));
};

export default function EstilosPorAtividade({
  tipos,
  estilos,
  modelosPorAtividade,
  tipoInicial,
}: {
  tipos: Tipo[];
  estilos: readonly Estilo[];
  modelosPorAtividade: Record<string, readonly string[]>;
  tipoInicial?: string;
}) {
  const [tipoAtivo, setTipoAtivo] = useState(tipoInicial ?? tipos[0]?.id ?? "");
  const [pesquisa, setPesquisa] = useState("");

  useEffect(() => {
    if (tipoInicial && tipos.some((item) => item.id === tipoInicial)) {
      setTipoAtivo(tipoInicial);
    }
  }, [tipoInicial, tipos]);
  const tiposFiltrados = tipos.filter((item) =>
    correspondePesquisa(item, pesquisa),
  );
  const tipo = tiposFiltrados.find((item) => item.id === tipoAtivo) ?? tiposFiltrados[0];
  const estilosDoTipo = tipo
    ? estilos.filter((estilo) => modelosPorAtividade[tipo.id]?.includes(estilo.id))
    : [];

  return (
    <section className="sec l-escuro modelos-estilos" aria-labelledby="modelos-estilos-titulo">
      <div className="wrap">
        <div className="modelos-estilos-intro">
          <span className="modelos-kicker">17 atividades · 3 estilos por atividade</span>
          <h2 id="modelos-estilos-titulo">Primeiro o negócio. Depois o estilo.</h2>
          <p>Cada atividade aparece uma única vez. Selecione o seu setor e compare lado a lado as três propostas visuais disponíveis.</p>
        </div>

        <label className="modelos-pesquisa-wrap">
          <span>Encontrar atividade ou serviço</span>
          <input
            className="modelos-pesquisa"
            type="search"
            value={pesquisa}
            onChange={(event) => setPesquisa(event.target.value)}
            placeholder="Ex.: mecânico, engomadoria, take-away..."
            aria-label="Pesquisar atividade ou serviço"
            aria-controls="modelos-atividades"
          />
        </label>

        <p className="modelos-resultados" role="status" aria-live="polite">
          {tiposFiltrados.length === 1 ? "1 atividade encontrada" : `${tiposFiltrados.length} atividades encontradas`}
          {pesquisa ? ` para “${pesquisa}”` : ""}
          {pesquisa && <button type="button" onClick={() => setPesquisa("")}>Limpar pesquisa</button>}
        </p>

        {tiposFiltrados.length > 0 && tipo ? (
          <>
            <div id="modelos-atividades" className="modelos-tipos" role="group" aria-label="Escolher atividade para comparar modelos">
              {tiposFiltrados.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={item.id === tipo.id ? "on" : ""}
                  aria-pressed={item.id === tipo.id}
                  onClick={() => setTipoAtivo(item.id)}
                >
                  {item.nome}
                </button>
              ))}
            </div>
            <div className="modelos-estilos-cab">
              <div><strong>{tipo.nome}</strong><span> — escolha a direção visual</span></div>
              <span>{estilosDoTipo.length} opções</span>
            </div>
            <div className="l-estilos modelos-estilos-grelha">
              {estilosDoTipo.map((estilo, index) => (
                <Link
                  key={estilo.id}
                  href={`/modelo/${tipo.id}?estilo=${estilo.id}`}
                  className="l-estilo modelos-estilo-card"
                  aria-label={`Ver demonstração ${getModeloDestaque(tipo.id, estilo.id)?.nome ?? estilo.nome} para ${tipo.nome}`}
                >
                  <div className="modelos-estilo-preview">
                    <div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização do site</span></div>
                    <Miniatura tipoId={tipo.id} estilo={estilo.id} />
                  </div>
                  <div className="modelos-estilo-card-copy">
                    <span className="modelos-estilo-meta">Proposta visual 0{index + 1} · {estilo.nome}</span>
                    <strong>{getModeloDestaque(tipo.id, estilo.id)?.nome ?? estilo.nome}</strong>
                    <span>{getModeloDestaque(tipo.id, estilo.id)?.descricao ?? estilo.desc}</span>
                    <b>Explorar este modelo <i aria-hidden="true">→</i></b>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div id="modelos-atividades" className="modelos-sem-resultados" role="status">
            <strong>Não encontrámos essa atividade ou serviço.</strong>
            <p>Experimente outro termo ou volte a ver todas as atividades.</p>
            <button type="button" onClick={() => setPesquisa("")}>Ver todas as atividades</button>
          </div>
        )}
      </div>
    </section>
  );
}
