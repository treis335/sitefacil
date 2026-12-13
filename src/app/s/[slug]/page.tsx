import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getTipo } from "@/lib/negocios";
import { redeUrl } from "@/lib/redes";
import { ROOT_DOMAIN, DIAS_TOLERANCIA, MARCA } from "@/lib/config";
import SiteView from "@/components/SiteView";

// Páginas dos clientes: guardadas em cache e renovadas a cada 5 minutos (e logo que o admin edita). Aguentam muito tráfego sem tocar na base de dados.
export const revalidate = 300;

const obter = cache((slug: string) => db.siteBySlug(slug));
// Sem renovação, o site sai do ar DIAS_TOLERANCIA dias depois de o alojamento terminar. Não se mexe no estado: renovar volta a pô-lo online.
const foraDoAr = cache(async (id: string) => {
  try { const r = await db.renovaEmDe(id); return !!r && Date.now() > new Date(r).getTime() + DIAS_TOLERANCIA * 86400000; }
  catch (e) { console.error("[site] não foi possível ver a renovação de", id, (e as Error).message); return false; } // em caso de erro, não tirar do ar por engano
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = await obter(slug);
  if (!s || s.estado !== "publicado") return { title: "Site não encontrado", robots: { index: false } };
  if (await foraDoAr(s.id)) return { title: "Site indisponível", robots: { index: false } };
  const tipo = getTipo(s.tipo)?.nome ?? "";
  const titulo = `${s.nome} | ${tipo} em ${s.cidade}`;
  const descricao = (s.descricao || `${s.nome}, ${tipo.toLowerCase()} em ${s.cidade}. Contacte-nos por telefone ou WhatsApp.`).slice(0, 160);
  const canonica = ROOT_DOMAIN ? { canonical: `https://${s.slug}.${ROOT_DOMAIN}` } : undefined; // o endereço bonito é o que o Google deve guardar
  return { title: titulo, description: descricao, alternates: canonica, openGraph: { title: titulo, description: descricao, type: "website", locale: "pt_PT" } };
}

export default async function SitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await obter(slug);
  if (!s || s.estado !== "publicado") notFound();
  if (await foraDoAr(s.id)) {
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px 16px", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 440 }}>
          <h1 style={{ fontSize: 24, margin: "0 0 12px" }}>Este site está temporariamente indisponível</h1>
          <p style={{ margin: "0 0 12px", lineHeight: 1.5 }}>O alojamento deste site terminou. Se é o proprietário, entre na sua conta {MARCA} e renove para o voltar a pôr online.</p>
        </div>
      </main>
    );
  }

  // Dados estruturados para o Google (negócio local)
  const ld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: s.nome,
    description: s.descricao || undefined,
    telephone: s.telefone,
    email: s.email || undefined,
    address: { "@type": "PostalAddress", streetAddress: s.morada || undefined, addressLocality: s.cidade, addressCountry: "PT" },
    sameAs: (["instagram", "facebook", "tiktok"] as const).map((r) => redeUrl(r, s[r])).filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <SiteView data={s} />
    </>
  );
}
