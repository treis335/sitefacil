import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import EditorSite from "@/components/EditorSite";
import { utilizador } from "@/lib/auth";
import { carregarConta } from "@/lib/conta";
import { limparTextos } from "@/lib/textos";
import { limparImagens } from "@/lib/imagens";
import { siteUrl } from "@/lib/config";

export const metadata = { title: "Personalizar o site" };

export default async function EditarTextos({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await utilizador();
  if (!u) redirect("/entrar");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sites, erroSites } = await carregarConta(u.sb, { compras: false, pedidos: false });
  if (erroSites) return <div className="pcard"><p role="alert">Não foi possível carregar este site para edição. Atualize a página dentro de momentos.</p><Link href="/conta/sites">Voltar aos meus sites</Link></div>;
  const s = sites.find((x) => x.id === id);
  if (!s) notFound();
  // Lido à parte: se a coluna ainda não existir, o resto da conta continua a funcionar.
  const { data, error } = await u.sb.from("sites").select("textos").eq("id", s.id).maybeSingle();
  // As imagens vêm à parte: se a coluna ainda não existir, os textos e os dados continuam a funcionar.
  const { data: im, error: erroIm } = await u.sb.from("sites").select("imagens").eq("id", s.id).maybeSingle();
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const rel = siteUrl(s.slug);
  const endereco = rel.startsWith("http") || !host ? rel : `${h.get("x-forwarded-proto") ?? "https"}://${host}${rel}`;

  return (
    <>
      <p className="pvoltar"><Link href={`/conta/sites/${s.id}`}>← {s.dados.nome}</Link></p>
      <h2>Personalizar o site</h2>
      <p className="nota">Altere os dados do negócio, as cores, as fotografias e os textos diretamente na pré-visualização. As alterações só ficam visíveis no site depois de carregar em Guardar.</p>
      {error
        ? <p className="nota">A edição de textos ainda não está ativa. Volte a tentar daqui a pouco.</p>
        : <EditorSite siteId={s.id} dados={s.dados} inicial={limparTextos(data?.textos)} imagens={limparImagens(im?.imagens, s.id)} imagensAtivas={!erroIm} endereco={endereco} />}
    </>
  );
}
