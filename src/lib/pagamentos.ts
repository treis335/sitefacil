/* eslint-disable @typescript-eslint/no-explicit-any */
// Tudo o que acontece DEPOIS de o Stripe falar connosco. Só corre no servidor, com a chave de serviço.
import type Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { sbAdmin } from "./db";
import { stripe, metodoDe } from "./stripe";
import { enviarEmail, urlAbsoluto } from "./email";
import { compraConfirmada, renovacaoConfirmada } from "./emailTemplates";

const log = (m: string, d: Record<string, unknown> = {}) => console.error(`[stripe] ${m}`, JSON.stringify(d));

// O método realmente usado (cartão, MB WAY, ...) está no PaymentIntent, não na sessão.
async function metodoReal(s: Stripe.Checkout.Session): Promise<ReturnType<typeof metodoDe>> {
  try {
    const id = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id;
    if (!id) return "cartao";
    const pi = await stripe().paymentIntents.retrieve(id, { expand: ["payment_method"] });
    const pm = pi.payment_method as Stripe.PaymentMethod | null;
    return metodoDe(pm?.type ?? pi.payment_method_types?.[0]);
  } catch (e) { log("não foi possível ler o método de pagamento", { sessao: s.id, erro: (e as Error).message }); return "cartao"; }
}

async function revalidar(siteId: string | null) {
  if (!siteId) return;
  const { data } = await sbAdmin().from("sites").select("slug").eq("id", siteId).maybeSingle();
  if (data?.slug) revalidatePath(`/s/${data.slug}`);
  revalidatePath("/conta", "layout");
}

export type Resultado = "ok" | "ja_pago" | "pagamento_duplicado" | "sessao_invalida" | "reembolsado" | "valor_errado" | "contrato_invalido" | "sem_compra" | "pago_sem_site" | "ignorado" | "pendente";

// Depois de um pagamento confirmado, fecha sessões antigas que ainda estejam abertas.
async function encerrarOutrasSessoes(compraId: string, sessaoAtual: string) {
  const { data, error } = await sbAdmin().from("checkout_tentativas")
    .select("stripe_session_id, estado")
    .eq("compra_id", compraId)
    .neq("stripe_session_id", sessaoAtual)
    .in("estado", ["aberta", "aguarda_pagamento"]);
  if (error) {
    log("não foi possível listar outras sessões da compra", { compra: compraId, erro: error.message });
    return;
  }

  for (const tentativa of (data ?? []) as { stripe_session_id: string | null; estado: string }[]) {
    if (!tentativa.stripe_session_id) continue;
    try {
      const outra = await stripe().checkout.sessions.retrieve(tentativa.stripe_session_id);
      if (outra.status === "open") {
        await stripe().checkout.sessions.expire(outra.id);
        const { error: erroEstado } = await sbAdmin().rpc("atualizar_checkout_estado", {
          p_compra: compraId, p_sessao: outra.id, p_estado: "expirada", p_expira: null,
        });
        if (erroEstado) log("sessão antiga expirada no Stripe mas não atualizada na base", { compra: compraId, sessao: outra.id, erro: erroEstado.message });
      } else if (outra.status === "complete" && outra.payment_status !== "paid") {
        log("ALERTA: existe outra sessão concluída com pagamento assíncrono ainda pendente", { compra: compraId, sessao: outra.id });
      }
    } catch (e) {
      log("não foi possível encerrar uma sessão anterior", { compra: compraId, sessao: tentativa.stripe_session_id, erro: (e as Error).message });
    }
  }
}

// Cumpre uma sessão paga. Idempotente: a função SQL decide tudo numa só transação.
export async function cumprirSessao(s: Stripe.Checkout.Session): Promise<Resultado> {
  if (s.payment_status !== "paid") return "pendente";
  const compraId = s.metadata?.compra_id;
  if (!compraId) { log("sessão sem compra_id", { sessao: s.id }); return "ignorado"; }
  const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null;
  const metodo = await metodoReal(s);
  const { data, error } = await sbAdmin().rpc("cumprir_compra", {
    p_compra: compraId, p_referencia: pi, p_metodo: metodo, p_valor_cent: s.amount_total ?? -1, p_moeda: s.currency ?? "", p_sessao: s.id,
  });
  if (error) { log("falha ao cumprir a compra", { sessao: s.id, compra: compraId, erro: error.message }); throw new Error(error.message); }
  const r = data as Resultado;
  if (r === "valor_errado" || r === "contrato_invalido" || r === "sem_compra" || r === "pago_sem_site" || r === "sessao_invalida") log(`compra não cumprida: ${r}`, { sessao: s.id, compra: compraId, total: s.amount_total, moeda: s.currency });
  if (r === "sessao_invalida") throw new Error("A sessão Stripe ainda não está associada à tentativa; o webhook deve ser repetido.");
  if (r === "contrato_invalido") throw new Error("O pagamento foi recebido, mas o preço ou o estado do contrato não corresponde à reserva. A reconciliação é obrigatória antes de publicar o site.");
  if (r === "pagamento_duplicado") log("ALERTA: outra sessão da compra já foi paga; requer reconciliação e possível reembolso manual", { sessao: s.id, compra: compraId, paymentIntent: pi });
  if (r === "ok" || r === "ja_pago" || r === "pagamento_duplicado") {
    await encerrarOutrasSessoes(compraId, s.id);
  }
  if (r === "ok") {
    await revalidar(s.metadata?.site_id ?? null);
    await avisarPagamento(compraId); // o pagamento já está feito: se o email falhar, não se desfaz nada (fica registado)
  }
  return r;
}

// Email de confirmação (compra nova ou renovação). Nunca faz falhar o webhook.
async function avisarPagamento(compraId: string) {
  try {
    const sb = sbAdmin();
    const { data: c } = await sb.from("compras").select("id, tipo, valor_cent, email_conta, site_id").eq("id", compraId).maybeSingle();
    if (!c || !(c as any).site_id) return;
    const k = c as any;
    const [{ data: site }, renova] = await Promise.all([
      sb.from("sites").select("id, nome, slug").eq("id", k.site_id).maybeSingle(),
      sb.from("sites_donos").select("renova_em").eq("site_id", k.site_id).maybeSingle(),
    ]);
    if (!site || !(renova.data as any)?.renova_em) return;
    const st = site as any, renovaEm = (renova.data as any).renova_em as string;
    const e = k.tipo === "renovacao"
      ? renovacaoConfirmada({ nome: st.nome, siteId: st.id, valorCent: k.valor_cent, renovaEm })
      : compraConfirmada({ nome: st.nome, endereco: urlAbsoluto(st.slug), siteId: st.id, valorCent: k.valor_cent, renovaEm });
    await enviarEmail({ chave: `compra:${k.id}`, tipo: k.tipo === "renovacao" ? "renovacao" : "compra", para: k.email_conta, assunto: e.assunto, html: e.html, texto: e.texto });
  } catch (e) { log("não foi possível enviar a confirmação", { compra: compraId, erro: (e as Error).message }); }
}

// Atualiza a tentativa identificada pela sessão. Eventos antigos nunca alteram a tentativa atual.
async function atualizarEstadoTentativa(s: Stripe.Checkout.Session, estado: "aguarda_pagamento" | "falhada" | "expirada", expira: string | null) {
  const compraId = s.metadata?.compra_id;
  if (!compraId) return;
  const { data, error } = await sbAdmin().rpc("atualizar_checkout_estado", {
    p_compra: compraId, p_sessao: s.id, p_estado: estado, p_expira: expira,
  });
  if (error) { log("não foi possível atualizar a tentativa", { sessao: s.id, compra: compraId, estado, erro: error.message }); throw new Error(error.message); }
  // false significa que o evento chegou antes da associação ou a sessão não pertence a esta compra.
  // Devolver erro ao Stripe permite repetir eventos que chegam antes de a associação ser persistida.
  if (data !== true) throw new Error("A sessão ainda não está associada à tentativa de checkout.");
}

// Multibanco: a referência pode continuar válida depois de a Checkout Session terminar.
export async function sessaoAguardaPagamento(s: Stripe.Checkout.Session) {
  const ate = new Date(Date.now() + 8 * 86400000).toISOString();
  await atualizarEstadoTentativa(s, "aguarda_pagamento", ate);
}

// Falha assíncrona: a compra permanece recuperável; só a tentativa atual é encerrada.
export async function falharSessao(s: Stripe.Checkout.Session) {
  await atualizarEstadoTentativa(s, "falhada", null);
}

// Expiração sem pagamento: encerra apenas a sessão correspondente e liberta uma nova tentativa.
export async function expirarSessao(s: Stripe.Checkout.Session) {
  await atualizarEstadoTentativa(s, "expirada", null);
}

// Reembolso total: a compra passa a "reembolsado". (Parciais não mexem no estado.)
export async function reembolsar(c: Stripe.Charge) {
  if (!c.refunded) return;
  const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
  if (!pi) return;
  const { error } = await sbAdmin().from("compras").update({ estado: "reembolsado" }).eq("referencia", pi).neq("estado", "reembolsado");
  if (error) { log("não foi possível marcar o reembolso", { cobranca: c.id, erro: error.message }); throw new Error(error.message); }
}
