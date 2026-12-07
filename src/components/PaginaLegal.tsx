import Topo from "./Topo";
import PageHero from "./PageHero";
import Rodape from "./Rodape";
import { LEGAL_PENDENTE } from "@/lib/config";

export type Seccao = [titulo: string, paragrafos: string[]];

export default function PaginaLegal({ titulo, atualizado, seccoes, extra }: { titulo: string; atualizado: string; seccoes: Seccao[]; extra?: React.ReactNode }) {
  return (
    <>
      <Topo escuro />
      <PageHero titulo={titulo} sub={`Última atualização: ${atualizado}`} />
      <main className="wrap estreito legal">
        {LEGAL_PENDENTE && <p className="legal-aviso">Texto em rascunho, a validar por um jurista antes do lançamento. Os dados da empresa ainda não estão preenchidos.</p>}
        {seccoes.map(([t, ps], i) => (
          <section key={t}><h2>{i + 1}. {t}</h2>{ps.map((p) => <p key={p}>{p}</p>)}</section>
        ))}
        {extra}
      </main>
      <Rodape />
    </>
  );
}
