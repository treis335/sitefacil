import { notFound } from "next/navigation";
import { getTipo } from "@/lib/negocios";
import SiteView from "@/components/SiteView";

export const metadata = { robots: { index: false, follow: false } };

// Versão sem barras do site de exemplo, para mostrar dentro de um telemóvel (iframe).
export default function Embed({ params, searchParams }: { params: { tipo: string }; searchParams: { estilo?: string } }) {
  const t = getTipo(params.tipo);
  if (!t) notFound();
  return <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "", facebook: "", tiktok: "", estilo: searchParams.estilo, ...t.demo }} demo mini />;
}
