import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const config = ler("src/lib/config.ts");
const availability = ler("src/lib/precos.ts");
const home = ler("src/app/page.tsx");
const checkoutUi = ler("src/components/Comprar.tsx");
const faq = ler("src/lib/ajuda.ts");
const terms = ler("src/app/termos/page.tsx");
const account = ler("src/lib/conta.ts");
const accountDetail = ler("src/app/conta/sites/[id]/page.tsx");
const siteCard = ler("src/components/SiteCard.tsx");
const cycle = ler("src/lib/ciclo.ts");
const emails = ler("src/lib/emailTemplates.ts");
const stripeCheckout = ler("src/lib/checkout.ts");
const webhook = ler("src/lib/pagamentos.ts");
const adminDb = ler("src/lib/dbAdmin.ts");
const adminPage = ler("src/app/admin/sites/[slug]/page.tsx");

test("a tabela comercial está centralizada nos valores aprovados", () => {
  assert.ok(config.split("\n").some((line) => line.trim() === 'import { POLITICA_PRECOS } from "./pricingPolicy";'));
  for (const value of [
    "POLITICA_PRECOS.precoRegularCent / 100",
    "POLITICA_PRECOS.precoFundadorCent / 100",
    "POLITICA_PRECOS.limiteFundadores",
    "POLITICA_PRECOS.renovacaoAnualCent / 100",
    "POLITICA_PRECOS.dominioIncluidoCent / 100",
  ]) assert.ok(config.includes(value), "Configuração não deriva de política única: " + value);
});

test("homepage e etapa de compra distinguem claramente oferta fundador e preço regular", () => {
  for (const source of [home, checkoutUi]) {
    assert.ok(source.includes("PRECO_FUNDADOR"));
    assert.ok(source.includes("LIMITE_FUNDADORES"));
    assert.ok(source.includes("PRECO"));
    assert.ok(source.includes("RENOVACAO"));
    assert.ok(source.includes("pagamento único"));
  }
  assert.ok(home.includes("registo automático de domínios próprios ainda está em validação"));
  assert.ok(checkoutUi.includes("não é cobrado qualquer domínio"));
});

test("termos e Centro de Ajuda já não comunicam os preços antigos", () => {
  for (const source of [terms, faq]) {
    assert.ok(source.includes("PRECO_FUNDADOR") || source.includes("99 €"));
    assert.ok(source.includes("PRECO") || source.includes("150 €"));
    assert.ok(source.includes("RENOVACAO") || source.includes("89 €"));
    assert.doesNotMatch(source, /60 € por ano/);
  }
  assert.ok(terms.includes("Quando o registo for ativado"));
  assert.ok(terms.includes("domínio será registado em nome legal do cliente"));
  assert.ok(terms.includes("pagará apenas a diferença"));
});

test("a área do cliente lê o contrato por site e falha fechada quando não consegue confirmar o preço", () => {
  assert.ok(account.includes('from("contratos_comerciais")'));
  assert.ok(account.includes("precoRenovacaoTotalCent"));
  assert.ok(account.includes("erroContratos"));
  assert.ok(accountDetail.includes("precoInicialCent !== null && !erroContratos"));
  assert.ok(accountDetail.includes("precoRenovacaoCent !== null && !erroContratos"));
  assert.ok(siteCard.includes("s.contrato ?"));
  assert.ok(siteCard.includes("Preço por confirmar"));
});

test("avisos automáticos de renovação usam o preço anual guardado no contrato", () => {
  assert.ok(cycle.includes('from("contratos_comerciais")'));
  assert.ok(cycle.includes("preco_renovacao_total_cent"));
  assert.ok(cycle.includes("renovacaoCent"));
  assert.ok(cycle.includes("Nunca enviar uma quantia estimada"));
  for (const name of ["lembrete", "expirou", "despublicado"]) {
    assert.match(emails, new RegExp(`function ${name}\\(o: \\{[^}]*renovacaoCent: number`));
  }
  assert.doesNotMatch(emails, /RENOVACAO/);
});

test("Stripe recebe metadata do contrato e apresenta a renovação anual bloqueada", () => {
  assert.ok(stripeCheckout.includes("preco_primeiro_ano_cent"));
  assert.ok(stripeCheckout.includes("preco_renovacao_anual_cent"));
  assert.ok(stripeCheckout.includes("Renovação anual contratada"));
  assert.ok(stripeCheckout.includes("sem débito automático"));
  assert.ok(stripeCheckout.includes("não tem um preço comercial confirmado"));
});

test("painel administrativo usa renovação transacional e idempotente", () => {
  assert.ok(adminDb.includes('rpc("registar_renovacao_manual"'));
  assert.ok(adminDb.includes("pedidoId"));
  assert.ok(adminPage.includes("contratoComercialPorSite"));
  assert.ok(adminPage.includes("pedidoId"));
  assert.doesNotMatch(adminDb, /RENOVACAO \* 100/);
  assert.doesNotMatch(adminPage, /RENOVACAO/);
});

test("a oferta de fundador é mostrada apenas enquanto existem vagas confirmadas", () => {
  assert.ok(availability.includes('from("ofertas_fundador_lugares")'));
  assert.ok(availability.includes('.eq("estado", "consumido")'));
  assert.ok(availability.includes('.eq("estado", "reservado")'));
  assert.ok(availability.includes('.gt("reservado_ate"'));
  assert.ok(availability.includes('count: "exact"'));
  assert.ok(availability.includes("return null;"));
  assert.ok(home.includes("vagasFundadorDisponiveis"));
  assert.ok(home.includes("vagasFundador > 0"));
  assert.ok(checkoutUi.includes("fundadoresDisponiveis"));
  assert.ok(checkoutUi.includes("ofertaFundadorDisponivel"));
  assert.ok(checkoutUi.includes("Preço regular"));
});

test("webhook não confirma um pagamento com contrato inválido", () => {
  assert.ok(webhook.includes('if (r === "contrato_invalido") throw new Error('));
  assert.ok(webhook.includes("reconciliação é obrigatória antes de publicar o site"));
});

test("checkout rejeita compras sem contrato antes de reutilizar qualquer sessão Stripe", () => {
  const guard = stripeCheckout.indexOf('if (["site", "renovacao"].includes(k.tipo) && !k.contrato_comercial_id)');
  const reservar = stripeCheckout.indexOf("let tentativa = await reservar(k.id)");
  assert.ok(guard >= 0);
  assert.ok(reservar > guard);
});

test("checkout não reutiliza uma sessão antiga com metadata ou montante diferente", () => {
  assert.ok(stripeCheckout.includes("sessao.metadata?.contrato_comercial_id === k.contrato_comercial_id"));
  assert.ok(stripeCheckout.includes("sessao.amount_total === k.valor_cent"));
  assert.ok(stripeCheckout.includes('stripe().checkout.sessions.expire(sessao.id)'));
  assert.ok(stripeCheckout.includes("O estado tem de ser reconciliado antes de iniciar uma nova tentativa."));
});

test("cada retry de checkout revalida a vaga e o preço antes de criar nova sessão Stripe", () => {
  const atualizar = stripeCheckout.indexOf("const atualizarPrecoDaReserva = async () =>");
  const primeiraReserva = stripeCheckout.indexOf("await atualizarPrecoDaReserva();", atualizar);
  const criarTentativa = stripeCheckout.indexOf("let tentativa = await reservar(k.id)");
  const expirarSessao = stripeCheckout.indexOf("await expirarTentativa(k.id, sessao.id)");
  const atualizarAposMismatch = stripeCheckout.indexOf("await atualizarPrecoDaReserva();", expirarSessao);
  const expirarDecisao = stripeCheckout.indexOf("await expirarTentativa(k.id, tentativa.stripe_session_id)");
  const atualizarAposExpirar = stripeCheckout.indexOf("await atualizarPrecoDaReserva();", expirarDecisao);
  assert.ok(atualizar >= 0);
  assert.ok(primeiraReserva > atualizar);
  assert.ok(criarTentativa > primeiraReserva);
  assert.ok(atualizarAposMismatch > expirarSessao);
  assert.ok(atualizarAposExpirar > expirarDecisao);
  assert.ok(stripeCheckout.includes('rpc("reservar_contrato_comercial"'));
  assert.ok(stripeCheckout.includes("compraAtual.valor_cent !== reserva.preco_primeiro_ano_total_cent"));
  assert.ok(stripeCheckout.includes("reserva.ambiente_teste !== modoTeste()"));
  assert.ok(stripeCheckout.includes("k.valor_cent = compraAtual.valor_cent"));
});

test("a inclusão de domínio próprio não é apresentada como disponível antes da ativação", () => {
  for (const source of [home, checkoutUi, terms, faq]) {
    assert.ok(source.includes("Quando o registo de domínios próprios estiver ativo") || source.includes("Quando a compra de domínios próprios estiver ativa") || source.includes("Quando a compra de domínios estiver ativa"));
    assert.ok((source.includes("ainda") && source.includes("validação")) || source.includes("ainda não estão ativos"));
  }
  assert.ok(terms.includes("Quando o registo for ativado"));
  assert.ok(faq.includes("Quando a compra de domínios próprios estiver ativa"));
});

test("quando a contagem falha, o site não apresenta a oferta como esgotada nem inventa o preço regular", () => {
  assert.ok(availability.includes("Promise<number | null>"));
  assert.ok(availability.includes("return null;"));
  assert.ok(home.includes('vagasFundador === null ? "Preço a confirmar'));
  assert.ok(home.includes('"A confirmar"'));
  assert.ok(checkoutUi.includes("precoPorConfirmar"));
  assert.ok(checkoutUi.includes("O servidor confirma a oferta e o preço exato"));
});
