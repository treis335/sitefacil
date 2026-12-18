"use client";

import Link from "next/link";
import { useState } from "react";
import Miniatura from "./Miniatura";
import { getModeloDestaque } from "@/lib/negocios";

type Tipo = { id: string; nome: string };

const normalizar = (valor: string) => valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();
type Estilo = { id: string; nome: string; desc: string };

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
  const tiposFiltrados = tipos.filter((item) => normalizar(item.nome).includes(normalizar(pesquisa)));
  const tipo = tiposFiltrados.find((item) => item.id === tipoAtivo) ?? tiposFiltrados[0];

  const estilosDoTipo = estilos.filter((estilo) =>
    modelosPorAtividade[tipo.id]?.includes(estilo.id),
  );

  return (
    <section className="sec l-escuro modelos-estilos" aria-labelledby="modelos-estilos-titulo">
      <div className="wrap">
        <div className="modelos-estilos-intro">
          <span className="modelos-kicker">17 atividades · 3 estilos por atividade</span>
          <h2 id="modelos-estilos-titulo">Primeiro o negócio. Depois o estilo.</h2>
          <p>Cada atividade aparece uma única vez. Selecione o seu setor e compare lado a lado as três propostas visuais disponíveis.</p>
        </div>
        <div className="modelos-tipos" role="group" aria-label="Escolher atividade para comparar modelos">
          {tipos.map((item) => (
            <button key={item.id} type="button" className={item.id === tipoAtivo ? "on" : ""} aria-pressed={item.id === tipoAtivo} onClick={() => setTipoAtivo(item.id)}>
              {item.nome}
            </button>
          ))}
        </div>
        <div className="modelos-estilos-cab">
          <div><strong>{tipo.nome}</strong><span> — escolha a direção visual</span></div>
          <span>{estilosDoTipo.length} opções</span>
        </div>
        <div className="l-estilos modelos-estilos-grelha">
          {estilosDoTipo.map((estilo) => (
            <Link key={estilo.id} href={`/modelo/${tipo.id}?estilo=${estilo.id}`} className="l-estilo modelos-estilo-card">
              <div className="modelos-estilo-preview">
                <div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização</span></div>
                <Miniatura tipoId={tipo.id} estilo={estilo.id} />
              </div>
              <div><strong>{getModeloDestaque(tipo.id, estilo.id)?.nome ?? estilo.nome}</strong><span>{getModeloDestaque(tipo.id, estilo.id)?.descricao ?? estilo.desc}</span><b>Ver demonstração <i aria-hidden="true">→</i></b></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
