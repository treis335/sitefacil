"use client";
import Link from "next/link";
import { useState } from "react";
import Miniatura from "./Miniatura";
type Tipo = { id: string; nome: string };
type Estilo = { id: string; nome: string; desc: string };
export default function EstilosPorAtividade({ tipos, estilos }: { tipos: Tipo[]; estilos: readonly Estilo[] }) {
 const [tipoAtivo, setTipoAtivo] = useState(tipos[0]?.id ?? "");
 const tipo = tipos.find((item) => item.id === tipoAtivo) ?? tipos[0];
 if (!tipo) return null;
 return <section className="sec l-escuro modelos-estilos" aria-labelledby="modelos-estilos-titulo"><div className="wrap">
  <div className="modelos-estilos-intro"><span className="modelos-kicker">Personalize a escolha</span><h2 id="modelos-estilos-titulo">{estilos.length} estilos. O seu negócio.</h2><p>Escolha uma atividade e compare os {estilos.length} visuais com o mesmo tipo de conteúdo. Assim consegue perceber como cada design valoriza os serviços, as fotografias e a identidade do seu negócio.</p></div>
  <div className="modelos-tipos" role="group" aria-label="Escolher atividade para comparar estilos">{tipos.map((item) => <button key={item.id} type="button" className={item.id === tipoAtivo ? "on" : ""} aria-pressed={item.id === tipoAtivo} onClick={() => setTipoAtivo(item.id)}>{item.nome}</button>)}</div>
  <div className="modelos-estilos-cab"><div><strong>{tipo.nome}</strong><span> — escolha o visual que melhor representa a sua marca</span></div><span>{estilos.length} opções</span></div>
  <div className="l-estilos modelos-estilos-grelha">{estilos.map((estilo) => <Link key={estilo.id} href={`/modelo/${tipo.id}?estilo=${estilo.id}`} className="l-estilo modelos-estilo-card"><div className="modelos-estilo-preview"><div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização</span></div><Miniatura tipoId={tipo.id} estilo={estilo.id} /></div><div><strong>{estilo.nome}</strong><span>{estilo.desc}</span><b>Ver demonstração <i aria-hidden="true">→</i></b></div></Link>)}</div>
 </div></section>;
}