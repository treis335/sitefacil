import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { codigoParceiroValido } from "@/lib/referenciaParceiro";
import { randomBytes } from "node:crypto";
import { limparDados } from "@/lib/dadosSite";
import { permitirPedido } from "@/lib/rateLimit";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { stripeAtivo, pagamentoSimulado, modoTeste } from "@/lib/stripe";
import { apagarRascunho } from "@/lib/rascunhos";
import { getTipo, getEstilo } from "@/lib/negocios";
import { TERMOS_VERSAO, PRECO } from "@/lib/config";
import { utilizador, origemValida } from "@/lib/auth";
import { limparTextos } from "@/lib/textos";
import { RESERVADOS, slugify, estadoLocal, MENSAGENS_ENDERECO, slugAlternativo, erroSlugDuplicado } from "@/lib/subdominio";

// Cria o RASCUNHO do site (estado "pendente", invisível) e a compra por pagar. O site só fica público quando o Stripe confirmar o pagamento (webhook).
// Exceção: com PAGAMENTO_SIMULADO=1 (só staging) publica logo, como o antigo pagamento de teste.
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "sites:create", 5, 3600))) return NextResponse.json({ erro: "Demasiadas tentativas. Aguarde antes de voltar a tentar." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  // A compra fica sempre ligada à conta com sessão iniciada (não ao email escrito num campo).
  const simulado = !stripeAtivo() && pagamentoSimulado();
  if (!stripeAtivo() && !simulado) return NextResponse.json({ erro: "Pagamentos em preparação. Volte a tentar em breve.", emPreparacao: true }, { status: 503 });
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Entre na sua conta para finalizar a compra.", precisaLogin: true }, { status: 401 });
  if (Number(req.headers.get("content-length") ?? 0) > 100_000) {
    return NextResponse.json({ erro: "Pedido demasiado grande." }, { status: 413 });
  }
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object" || Array.isArray(b) || !getTipo(b.tipo)) {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }
  const validacao = limparDados(b);
  if ("erro" in validacao) return NextResponse.json({ erro: validacao.erro }, { status: 400 });
  const dados = validacao.valor;
  // A referência nunca é aceite do body: só conta o cookie criado ao entrar pelo link do parceiro.
  const cookieStore = await cookies();
  const consentido = cookieStore.get("sf_consent")?.value === "all";
  const codigoCookie = consentido
    ? (cookieStore.get("sf_ref")?.value ?? (typeof b.ref === "string" ? b.ref : ""))
    : "";
  let refValidada = "";
  if (codigoParceiroValido(codigoCookie)) {
    try {
      const parceiro = await db.parceiroPorCodigo(codigoCookie);
      if (parceiro && parceiro.id !== u.id) refValidada = codigoCookie;
    } catch {
      return NextResponse.json({ erro: "Não foi possível validar a referência do parceiro. Tente novamente." }, { status: 503 });
    }
  }
  const emailConta = u.email.toLowerCase();
  if (b.aceito !== true) return NextResponse.json({ erro: "É necessário aceitar os Termos e a Política de Privacidade." }, { status: 400 });
  if (b.pedidoImediato !== true) return NextResponse.json({ erro: "É necessário confirmar o pedido de início imediato do serviço." }, { status: 400 });
  // Endereço escolhido pelo cliente (validado aqui outra vez); sem ele, sai do nome do negócio.
  // Um rascunho antigo da mesma pessoa com o mesmo endereço (pagamento cancelado) é substituído; o de outra pessoa conta como ocupado.
  const ocupado = async (slug: string) => {
    const o = await db.slugOcupado(slug);
    if (!o) return false;
    if (o.estado === "pendente" && o.donoId === u.id) { await apagarRascunho(o.id); return false; }
    return true;
  };
  let slug: string;
  const pedido = typeof b.endereco === "string" ? slugify(b.endereco) : "";
  try {
    if (pedido) {
      const e = estadoLocal(pedido);
      if (e) return NextResponse.json({ erro: MENSAGENS_ENDERECO[e], campo: "endereco" }, { status: 400 });
      if (await ocupado(pedido)) return NextResponse.json({ erro: MENSAGENS_ENDERECO.ocupado, campo: "endereco" }, { status: 409 });
      slug = pedido;
    } else {
      const baseSlug = slugify(b.nome) || "site";
      slug = baseSlug.length >= 3 && !RESERVADOS.has(baseSlug)
        ? baseSlug
        : slugAlternativo(baseSlug, randomBytes(4).toString("hex"));

      // Verifica alternativas antes de criar. A inserção volta a validar a unicidade
      // porque outro pedido pode reservar o mesmo endereço em simultâneo.
      for (let tentativa = 0; tentativa < 5; tentativa++) {
        if (!(await ocupado(slug))) break;
        if (tentativa === 4) throw new Error("Não foi possível gerar um endereço livre.");
        slug = slugAlternativo(baseSlug, randomBytes(4).toString("hex"));
      }
    }
  } catch (e) {
    console.error("[conta] verificação do endereço falhou:", (e as Error).message);
    return NextResponse.json({ erro: "Não foi possível verificar o endereço agora. Tente outra vez." }, { status: 503 });
  }
  let siteId: string | null = null;
  try {
    const dadosSite = {
      tipo: b.tipo,
      ...dados,
      descricao: typeof b.descricao === "string" ? b.descricao.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 1000) : "",
      estilo: getEstilo(dados.estilo),
      textos: limparTextos(b.textos),
      termos: `${TERMOS_VERSAO}; pedido_inicio_imediato=sim; reconhecimento_perda_livre_resolucao_apos_execucao_total=sim; ${new Date().toISOString()}`,
      ref: refValidada,
    };
    let site: Awaited<ReturnType<typeof db.createSite>> | null = null;
    const tentativasCriacao = pedido ? 1 : 5;
    for (let tentativa = 0; tentativa < tentativasCriacao; tentativa++) {
      try {
        site = await db.createSite(slug, dadosSite, simulado ? "publicado" : "pendente");
        break;
      } catch (erro) {
        if (pedido || !erroSlugDuplicado(erro) || tentativa === tentativasCriacao - 1) throw erro;
        // Outra criação ganhou a corrida pelo mesmo endereço. Repete apenas a inserção.
        slug = slugAlternativo(slugify(b.nome) || "site", randomBytes(4).toString("hex"));
      }
    }
    if (!site) throw new Error("Não foi possível criar o site.");
    siteId = site.id;
    // Dono e compra são obrigatórios: se falharem, o rascunho desfaz-se e o cliente é avisado (nunca fica um site sem dono ou sem compra).
    // Rascunho: renova_em = agora (o ano de alojamento só começa quando o pagamento for confirmado).
    await db.registarDono(site.id, emailConta, u.id, simulado ? undefined : new Date().toISOString());
    const contrato = await db.reservarContratoComercial(site.id, u.id, {
      ambienteTeste: simulado || modoTeste(),
      confirmarTeste: simulado,
    });
    const compraId = await db.registarCompra(
      site.id,
      emailConta,
      `Site ${site.nome} (primeiro ano de serviço)`,
      contrato.precoPrimeiroAnoTotalCent,
      simulado ? "teste" : "cartao",
      u.id,
      {
        estado: simulado ? "pago" : "pendente",
        tipo: "site",
        contratoComercialId: contrato.id,
      },
    );
    if (simulado) revalidatePath(`/s/${site.slug}`);
    return NextResponse.json({
      slug: site.slug,
      id: site.id,
      compraId,
      simulado,
      contaOk: true,
      preco: {
        categoria: contrato.categoria,
        primeiroAnoCent: contrato.precoPrimeiroAnoTotalCent,
        renovacaoAnualCent: contrato.precoRenovacaoTotalCent,
        moeda: contrato.moeda,
      },
    });
  } catch (e) {
    console.error(`[conta] rascunho ${slug} (${siteId ?? "sem id"}) por ${emailConta}:`, (e as Error).message);
    if (siteId) { try { await apagarRascunho(siteId); } catch (x) { console.error(`[conta] rascunho ${siteId} por desfazer:`, (x as Error).message); } }
    if (pedido && /duplicate|unique|23505/i.test((e as Error).message)) return NextResponse.json({ erro: MENSAGENS_ENDERECO.ocupado, campo: "endereco" }, { status: 409 });
    return NextResponse.json({ erro: "Não foi possível guardar o seu site. Tente outra vez." }, { status: 500 });
  }
}
