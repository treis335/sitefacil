import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getTipo } from "@/lib/negocios";
import { redeUrl } from "@/lib/redes";
import { ROOT_DOMAIN } from "@/lib/config";
import SiteView from "@/components/SiteView";

// Páginas dos clientes: guardadas em cache e renovadas a cada 5 minutos (e logo que o admin edita). Aguentam muito tráfego sem tocar na base de dados.
export const revalidate = 300;

const obter = cache((slug: string) => db.siteBySlug(slug));

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const s = await obter(params.slug);
  if (!s || s.estado !== "publicado") return { title: "Site não encontrado", robots: { index: false } };
  const tipo = getTipo(s.tipo)?.nome ?? "";
  const titulo = `${s.nome} | ${tipo} em ${s.cidade}`;
  const descricao = (s.descricao || `${s.nome}, ${tipo.toLowerCase()} em ${s.cidade}. Contacte-nos por telefone ou WhatsApp.`).slice(0, 160);
  const canonica = ROOT_DOMAIN ? { canonical: `https://${s.slug}.${ROOT_DOMAIN}` } : undefined; // o endereço bonito é o que o Google deve guardar
  return { title: titulo, description: descricao, alternates: canonica, openGraph: { title: titulo, description: descricao, type: "website", locale: "pt_PT" } };
}

export default async function SitePage({ params }: { params: { slug: string } }) {
  const s = await obter(params.slug);
  if (!s || s.estado !== "publicado") notFound();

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
