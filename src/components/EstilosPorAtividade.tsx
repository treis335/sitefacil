"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Miniatura from "./Miniatura";
import { ESTILOS_RECOMENDADOS, getModeloDestaque } from "@/lib/negocios";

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
  const [estiloComparacao, setEstiloComparacao] = useState("recomendado");
  const atividades = useMemo(() => tipos.filter((tipo) => correspondePesquisa(tipo, pesquisa)), [tipos, pesquisa]);
  const opcoesEstilo = ESTILOS_RECOMENDADOS;

  return (
    <section className="sec l-escuro modelos-estilos modelos-vitrine" aria-labelledby="modelos-estilos-titulo">
      <div className="wrap">
        <div className="modelos-estilos-intro">
          <span className="modelos-kicker">{tipos.length} atividades · várias direções visuais</span>
          <h2 id="modelos-estilos-titulo">Encontre o visual certo para o seu negócio.</h2>
          <p>Uma primeira impressão de cada negócio. Abra o modelo para explorar todos os estilos disponíveis.</p>
        </div>
        <label className="modelos-pesquisa-wrap">
          <span>Pesquisar negócio ou serviço</span>
          <input className="modelos-pesquisa" type="search" value={pesquisa} onChange={(event) => setPesquisa(event.target.value)} placeholder="Ex.: mecânico, engomadoria, take-away..." aria-label="Pesquisar negócio ou serviço" />
        </label>
        <div className="modelos-comparador-estilos">
          <div className="modelos-comparador-copy">
            <span>EXPERIMENTE A DIREÇÃO VISUAL</span>
            <strong>Veja o mesmo negócio com outro estilo.</strong>
          </div>
          <div className="modelos-estilos-opcoes" role="group" aria-label="Comparar estilos visuais">
            <button type="button" className={estiloComparacao === "recomendado" ? "ativo" : ""} aria-pressed={estiloComparacao === "recomendado"} onClick={() => setEstiloComparacao("recomendado")}>Recomendado</button>
            {opcoesEstilo.map((opcao) => (
              <button key={opcao.id} type="button" className={estiloComparacao === opcao.id ? "ativo" : ""} aria-pressed={estiloComparacao === opcao.id} onClick={() => setEstiloComparacao(opcao.id)}>{opcao.nome}</button>
            ))}
          </div>
        </div>
        <p className="modelos-resultados" role="status" aria-live="polite">
          {atividades.length} {atividades.length === 1 ? "negócio" : "negócios"}
          {estiloComparacao !== "recomendado" && <span> · Pré-visualização: {opcoesEstilo.find((item) => item.id === estiloComparacao)?.nome}</span>}
          {pesquisa && <button type="button" onClick={() => setPesquisa("")}>Limpar pesquisa</button>}
        </p>
        {atividades.length ? (
          <div className="modelos-negocios-grelha">
            {atividades.map((tipo, index) => {
              const ids = modelosPorAtividade[tipo.id] ?? [];
              const estiloId = estiloComparacao === "recomendado" ? ids[0] : estiloComparacao;
              const estilo = estilos.find((item) => item.id === estiloId);
              if (!estilo) return null;
              const destaque = getModeloDestaque(tipo.id, estilo.id);
              return (
                <Link key={tipo.id} href={`/modelo/${tipo.id}?estilo=${estilo.id}`} className="modelos-negocio-destaque" aria-label={`Explorar modelos de ${tipo.nome}, exemplo ${destaque?.nome ?? estilo.nome}`}>
                  <div className="modelos-negocio-preview"><Miniatura tipoId={tipo.id} estilo={estilo.id} priority={index < 2} /></div>
                  <div className="modelos-negocio-copy">
                    <div><span className="modelos-negocio-supra">WEBSITE PARA</span><h3>{tipo.nome}</h3></div>
                    <div className="modelos-negocio-meta"><span>{destaque?.nome ?? estilo.nome}</span><b>Ver modelos <i aria-hidden="true">↗</i></b></div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="modelos-sem-resultados" role="status"><strong>Não encontrámos esse negócio ou serviço.</strong><p>Experimente outra palavra ou volte a ver todos os negócios.</p><button type="button" onClick={() => setPesquisa("")}>Ver todos os negócios</button></div>
        )}
      </div>
    </section>
  );
}
