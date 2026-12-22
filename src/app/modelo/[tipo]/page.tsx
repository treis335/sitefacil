import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTipo, getEstilo, ESTILOS, MODELOS_RECOMENDADOS } from "@/lib/negocios";
import { MARCA } from "@/lib/config";

import SiteView from "@/components/SiteView";
import DispositivoToggle from "@/components/DispositivoToggle";
import PartilharModelo from "@/components/PartilharModelo";

export async function generateMetadata({ params }: { params: Promise<{ tipo: string }> }): Promise<Metadata> {
  const { tipo } = await params;
  const negocio = getTipo(tipo);
  if (!negocio) return {};
  const title = `Modelo de site para ${negocio.nome} | ${MARCA}`;
  const description = `Veja a demonstração de um site para ${negocio.nome.toLowerCase()}, explore os estilos e personalize o seu próprio website.`;
  return {
    title,
    description,
    alternates: { canonical: `/modelo/${negocio.id}` },
    openGraph: { type: "website", title, description },
  };
}
export default async function Modelo({ params, searchParams }: { params: Promise<{ tipo: string }>; searchParams: Promise<{ estilo?: string }> }) {
  const [{ tipo }, query] = await Promise.all([params, searchParams]);
  const t = getTipo(tipo);
  if (!t) notFound();
  const recomendados = MODELOS_RECOMENDADOS[t.id] ?? ["moderno", "elegante", "minimal"];
  const estiloInicial = recomendados[0] ?? "moderno";
  const estilo = query.estilo ? getEstilo(query.estilo) : getEstilo(estiloInicial);
  return (
    <main className="modelo-pagina">
      <DispositivoToggle src={`/embed/${t.id}?estilo=${estilo}`}>
        <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "instagram", facebook: "facebook", tiktok: "tiktok", estilo, ...t.demo }} demo />
      </DispositivoToggle>
      <div className="barra-compra">
        <div className="wrap barra-in">
          <div className="seletor-estilos-modelo">
            <nav className="estilos-sel" role="group" aria-label="Todos os estilos disponíveis">
              {ESTILOS.map((e) => (
                <Link key={e.id} replace scroll={false} href={`/modelo/${t.id}?estilo=${e.id}`} className={e.id === estilo ? "on" : ""} aria-current={e.id === estilo ? "page" : undefined}>{e.nome}</Link>
              ))}
            </nav>
          </div>
          <div className="linha">
            <PartilharModelo negocio={t.nome} />
            <Link href="/modelos" className="btn btn-sec">Modelos</Link>
            <Link href={`/comprar/${t.id}?estilo=${estilo}`} className="btn">Quero este site</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
