import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getTipo, getEstilo } from "@/lib/negocios";
import { TERMOS_VERSAO, PRECO } from "@/lib/config";
import { utilizador, origemValida } from "@/lib/auth";
import { limparTextos } from "@/lib/textos";
import { RESERVADOS, slugify, estadoLocal, MENSAGENS_ENDERECO } from "@/lib/subdominio";

// TESTE: cria e publica o site logo. Com Stripe, isto passa a correr no webhook de pagamento.
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  // A compra fica sempre ligada à conta com sessão iniciada (não ao email escrito num campo).
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Entre na sua conta para finalizar a compra.", precisaLogin: true }, { status: 401 });
  const b = await req.json();
  if (!getTipo(b.tipo) || !b.nome?.trim() || !b.cidade?.trim() || !b.telefone?.trim()) {
    return NextResponse.json({ erro: "Preencha nome, cidade e telefone." }, { status: 400 });
  }
  const emailConta = u.email.toLowerCase();
  if (b.aceito !== true) return NextResponse.json({ erro: "É necessário aceitar os Termos e a Política de Privacidade." }, { status: 400 });
  // Endereço escolhido pelo cliente (validado aqui outra vez); sem ele, sai do nome do negócio.
  let slug: string;
  const pedido = typeof b.endereco === "string" ? slugify(b.endereco) : "";
  if (pedido) {
    const e = estadoLocal(pedido);
    if (e) return NextResponse.json({ erro: MENSAGENS_ENDERECO[e], campo: "endereco" }, { status: 400 });
    if (await db.siteBySlug(pedido)) return NextResponse.json({ erro: MENSAGENS_ENDERECO.ocupado, campo: "endereco" }, { status: 409 });
    slug = pedido;
  } else {
    slug = slugify(b.nome) || "site";
    if (RESERVADOS.has(slug) || (await db.siteBySlug(slug))) slug += "-" + Math.random().toString(36).slice(2, 6);
  }
  try {
    const site = await db.createSite(slug, {
      tipo: b.tipo,
      nome: String(b.nome).trim(),
      cidade: String(b.cidade).trim(),
      telefone: String(b.telefone).trim(),
      email: String(b.email ?? "").trim(),
      morada: String(b.morada ?? "").trim(),
      horario: String(b.horario ?? "").trim(),
      descricao: String(b.descricao ?? "").trim(),
      instagram: String(b.instagram ?? "").trim(),
      facebook: String(b.facebook ?? "").trim(),
      tiktok: String(b.tiktok ?? "").trim(),
      estilo: getEstilo(b.estilo),
      textos: limparTextos(b.textos),
      termos: `${TERMOS_VERSAO} ${new Date().toISOString()}`,
      ref: String(b.ref ?? "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30),
      servicos: ((b.servicos as string[]) ?? []).map((s) => String(s).trim()).filter(Boolean),
    });
    // Liga o site à conta e regista a compra. Se falhar, o site continua criado, mas dizemos ao cliente e registamos o motivo.
    let contaOk = true;
    if (!process.env.SUPABASE_SERVICE_KEY) {
      contaOk = false;
      console.error(`[conta] SUPABASE_SERVICE_KEY em falta: o site ${site.slug} não ficou ligado à conta ${emailConta}.`);
    } else {
      try { await db.registarDono(site.id, emailConta, u.id); }
      catch (e) { contaOk = false; console.error(`[conta] site ${site.slug} (${site.id}) sem dono (${emailConta}):`, (e as Error).message); }
      try { await db.registarCompra(site.id, emailConta, `Site ${site.nome} (1.º ano de alojamento incluído)`, PRECO * 100, "teste", u.id); }
      catch (e) { console.error(`[conta] compra do site ${site.slug} (${site.id}) por registar (${emailConta}):`, (e as Error).message); }
    }
    revalidatePath(`/s/${site.slug}`);
    return NextResponse.json({ slug: site.slug, id: site.id, contaOk });
  } catch (e) {
    if (pedido && /duplicate|unique|23505/i.test((e as Error).message)) return NextResponse.json({ erro: MENSAGENS_ENDERECO.ocupado, campo: "endereco" }, { status: 409 });
    return NextResponse.json({ erro: "Erro ao guardar o site: " + (e as Error).message }, { status: 500 });
  }
}
