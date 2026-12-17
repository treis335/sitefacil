import Topo from "./Topo";
import PageHero from "./PageHero";
import Rodape from "./Rodape";
import { IDENTIFICACAO_PENDENTE, LEGAL_REVISAO_APROVADA } from "@/lib/config";

export type Seccao = [titulo: string, paragrafos: string[]];

export default function PaginaLegal({ titulo, atualizado, seccoes, extra }: { titulo: string; atualizado: string; seccoes: Seccao[]; extra?: React.ReactNode }) {
  return (
    <>
      <Topo escuro />
      <PageHero titulo={titulo} sub={`Última atualização: ${atualizado}`} />
      <main className="wrap estreito legal">
        {IDENTIFICACAO_PENDENTE && (
          <p className="legal-aviso">
            A identificação legal do prestador e os contactos obrigatórios ainda não estão preenchidos. Este documento não pode ser usado como versão contratual final.
          </p>
        )}
        {!LEGAL_REVISAO_APROVADA && (
          <p className="legal-aviso">
            Documento em versão de trabalho, sujeito a revisão por advogado e à confirmação de que corresponde ao funcionamento real da plataforma. Não constitui aconselhamento jurídico nem uma versão final aprovada para contratação.
          </p>
        )}
        {seccoes.map(([t, ps], i) => (
          <section key={t}><h2>{i + 1}. {t}</h2>{ps.map((p) => <p key={p}>{p}</p>)}</section>
        ))}
        {extra}
      </main>
      <Rodape />
    </>
  );
}
