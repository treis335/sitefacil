import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { utilizador, origemValida } from "@/lib/auth";
import { db } from "@/lib/db";
import { limparTextos } from "@/lib/textos";
import { limparDados, podarServicos } from "@/lib/dadosSite";

// O cliente grava os textos do seu site. Só funciona se o site for dele: a base de dados só devolve os sites da pessoa com sessão.
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const siteId = String(b.siteId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(siteId)) return NextResponse.json({ erro: "Site inválido." }, { status: 400 });
  let textos = limparTextos(b.textos);
  // Os dados do negócio são opcionais: se vierem, têm de passar na mesma validação da compra.
  let dados = null;
  if (b.dados !== undefined) {
    const v = limparDados(b.dados);
    if ("erro" in v) return NextResponse.json({ erro: v.erro }, { status: 400 });
    dados = v.valor;
    textos = podarServicos(textos, dados.servicos.length);
  }

  const { data: dono } = await u.sb.from("sites_donos").select("site_id").eq("site_id", siteId).maybeSingle();
  if (!dono) return NextResponse.json({ erro: "Site não encontrado nesta conta." }, { status: 404 });
  const { data: s } = await u.sb.from("sites").select("slug").eq("id", siteId).maybeSingle();
  if (!s) return NextResponse.json({ erro: "Site não encontrado." }, { status: 404 });

  try { await db.atualizarSiteCliente(siteId, { textos, ...(dados ?? {}) }); }
  catch (e) {
    const m = (e as Error).message;
    console.error(`[textos] site ${siteId}:`, m);
    // Códigos curtos para sabermos a causa sem abrir os registos do servidor.
    const motivo = m === "COLUNA_EM_FALTA" ? "A edição de textos ainda não está ativa (falta correr o SQL dos textos)."
      : /SUPABASE_SERVICE_KEY/.test(m) ? "Não foi possível guardar. [falta a variável SUPABASE_SERVICE_KEY na Vercel]"
      : m === "NENHUMA_LINHA_ALTERADA" ? "Não foi possível guardar. [a base de dados recusou a escrita: confirme que SUPABASE_SERVICE_KEY é a chave secreta]"
      : m === "NAO_CONFERE" ? "Não foi possível guardar. [o que ficou gravado não confere]"
      : `Não foi possível guardar. [${m.slice(0, 120)}]`;
    return NextResponse.json({ erro: motivo }, { status: 500 });
  }
  revalidatePath(`/s/${s.slug}`);
  revalidatePath("/s/[slug]", "page"); // reforço: renova todas as páginas de clientes na próxima visita
  return NextResponse.json({ ok: true, textos, dados });
}
