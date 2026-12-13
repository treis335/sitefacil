import { notFound } from "next/navigation";
import { getTipo } from "@/lib/negocios";
import SiteView from "@/components/SiteView";
import { limparTextos } from "@/lib/textos";
import { limparImagens } from "@/lib/imagens";

export const metadata = { robots: { index: false, follow: false } };

const CAMPOS = ["nome", "cidade", "telefone", "email", "morada", "horario", "descricao", "instagram", "facebook", "tiktok"] as const;

// Lê os dados de pré-visualização (?d=JSON) e deixa passar só texto curto nos campos conhecidos.
function lerDados(raw?: string | string[]) {
  const r: Record<string, unknown> = {};
  try {
    const o = JSON.parse(Array.isArray(raw) ? raw[0] : raw ?? "");
    for (const c of CAMPOS) if (typeof o[c] === "string") r[c] = o[c].slice(0, 300);
    if (Array.isArray(o.servicos)) r.servicos = o.servicos.filter((s: unknown) => typeof s === "string").slice(0, 12).map((s: string) => s.slice(0, 80));
    r.textos = limparTextos(o.textos);
    r.imagens = limparImagens(o.imagens, undefined, true); // fotos ainda no navegador (só para ver, nunca se gravam)
  } catch {}
  return r;
}

// Versão sem barras do site, para mostrar dentro de um telemóvel (iframe).
export default async function Embed({ params, searchParams }: { params: Promise<{ tipo: string }>; searchParams: Promise<{ estilo?: string; d?: string | string[] }> }) {
  const [{ tipo }, query] = await Promise.all([params, searchParams]);
  const t = getTipo(tipo);
  if (!t) notFound();
  return <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "", facebook: "", tiktok: "", estilo: query.estilo, ...t.demo, ...lerDados(query.d) }} demo mini animar />;
}
