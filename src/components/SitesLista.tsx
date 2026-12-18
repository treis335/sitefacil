"use client";

import { useMemo, useState } from "react";
import SiteCard from "@/components/SiteCard";
import { estadoSite, type SiteConta } from "@/lib/conta";

type Filtro = "todos" | "online" | "atencao" | "pendentes";
const FILTROS: { id: Filtro; nome: string }[] = [
  { id: "todos", nome: "Todos" },
  { id: "online", nome: "Online" },
  { id: "atencao", nome: "A precisar de atenção" },
  { id: "pendentes", nome: "Por pagar" },
];

const normalizar = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-PT").trim();

export default function SitesLista({ sites }: { sites: SiteConta[] }) {
  const [pesquisa, setPesquisa] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const filtrados = useMemo(() => {
    const termos = normalizar(pesquisa).split(/\s+/).filter(Boolean);
    return sites.filter((s) => {
      const estado = estadoSite(s.renovaEm, s.estado);
      const correspondeFiltro = filtro === "todos"
        || (filtro === "online" && !estado.pendente && !estado.suspenso && !estado.expirado)
        || (filtro === "atencao" && estado.atencao && !estado.pendente)
        || (filtro === "pendentes" && estado.pendente);
      const texto = normalizar([s.dados.nome, s.dados.cidade, s.dados.tipo, s.slug, ...s.dominios.map((d) => d.dominio)].join(" "));
      const correspondePesquisa = termos.every((termo) => texto.includes(termo));
      return correspondeFiltro && correspondePesquisa;
    });
  }, [sites, pesquisa, filtro]);

  return (
    <section className="sites-lista" aria-label="Lista de sites">
      <div className="sites-ferramentas">
        <label className="sites-pesquisa">
          <span className="sr-only">Pesquisar sites</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
          <input type="search" value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} placeholder="Pesquisar por nome, cidade ou domínio…" autoComplete="off" />
          {pesquisa && <button type="button" onClick={() => setPesquisa("")} aria-label="Limpar pesquisa">×</button>}
        </label>
        <div className="sites-filtros" role="group" aria-label="Filtrar sites">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" className={filtro === f.id ? "ativo" : ""} aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>{f.nome}</button>
          ))}
        </div>
      </div>
      <p className="sites-resultado" role="status" aria-live="polite">
        {filtrados.length} {filtrados.length === 1 ? "site encontrado" : "sites encontrados"}
        {(pesquisa || filtro !== "todos") && " com os filtros atuais"}
      </p>
      {filtrados.length > 0 ? (
        <div className="pgrid">{filtrados.map((s) => <SiteCard key={s.id} s={s} />)}</div>
      ) : (
        <div className="pcard sites-vazio">
          <strong>{sites.length === 0 ? "Ainda não tem sites nesta conta." : "Não encontrámos sites com estes critérios."}</strong>
          <p className="nota">{sites.length === 0 ? "Escolha um modelo para criar o primeiro site do seu negócio." : "Experimente outra pesquisa ou limpe os filtros para voltar a ver todos os sites."}</p>
          {sites.length > 0
            ? <button type="button" className="btn btn-sm btn-sec" onClick={() => { setPesquisa(""); setFiltro("todos"); }}>Limpar pesquisa e filtros</button>
            : <a className="btn btn-sm" href="/modelos">Ver modelos</a>}
        </div>
      )}
    </section>
  );
}
