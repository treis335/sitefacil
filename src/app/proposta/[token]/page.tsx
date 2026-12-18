import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteView from "@/components/SiteView";
import ReclamarProposta from "@/components/ReclamarProposta";
import { obterProposta } from "@/lib/propostas";
import { utilizador } from "@/lib/auth";
import type { SiteData } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/i.test(token)) return { title: "Proposta não encontrada", robots: { index: false, follow: false } };
  return {
    title: "Demonstração privada de website | SiteFácil",
    robots: { index: false, follow: false, noarchive: true, nosnippet: true },
  };
}

export default async function PropostaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/i.test(token)) notFound();
  const [proposta, u] = await Promise.all([obterProposta(token), utilizador()]);
  if (!proposta) notFound();
  const expirada = proposta.estado === "expirada" || new Date(proposta.expira_em).getTime() <= Date.now();
  const reclamada = proposta.estado === "reclamada";
  if (reclamada) {
    return <main className="prop-estado"><h1>Esta proposta já foi reclamada</h1><p>O site foi associado à conta que o reclamou.</p></main>;
  }
  if (expirada || proposta.estado === "cancelada") {
    return <main className="prop-estado"><h1>Esta proposta já não está disponível</h1><p>O prazo de demonstração terminou. Contacte quem lhe enviou a proposta se pretender continuar.</p></main>;
  }
  const dados = proposta.dados_site as SiteData;
  if (!dados || typeof dados !== "object" || typeof dados.nome !== "string" || typeof dados.tipo !== "string") notFound();

  return (
    <main className="prop-pagina">
      <aside className="prop-nota" aria-label="Informação da pré-visualização">
        <span className="prop-nota-estado">Pré-visualização privada</span>
        <span className="prop-nota-validade">Disponível até {new Date(proposta.expira_em).toLocaleDateString("pt-PT")}</span>
        <details>
          <summary>Informação sobre esta proposta</summary>
          <p>Este site foi preparado com informação fornecida por um parceiro. Ainda não foi publicado nem aprovado pelo negócio. Os dados e conteúdos devem ser confirmados pelo respetivo proprietário antes da publicação.</p>
        </details>
      </aside>
      <SiteView data={dados} demo preview />
      <ReclamarProposta token={token} autenticado={!!u} />
    </main>
  );
}
