/* eslint-disable @typescript-eslint/no-explicit-any */
// Tudo o que acontece DEPOIS de o Stripe falar connosco. Só corre no servidor, com a chave de serviço.
import type Stripe from "stripe";
import { revalidatePath } from "next/cache";
import { sbAdmin } from "./db";
import { stripe, metodoDe } from "./stripe";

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

export type Resultado = "ok" | "ja_pago" | "reembolsado" | "valor_errado" | "sem_compra" | "pago_sem_site" | "ignorado" | "pendente";

// Cumpre uma sessão paga. Idempotente: a função SQL decide tudo numa só transação.
export async function cumprirSessao(s: Stripe.Checkout.Session): Promise<Resultado> {
  if (s.payment_status !== "paid") return "pendente";
  const compraId = s.metadata?.compra_id;
  if (!compraId) { log("sessão sem compra_id", { sessao: s.id }); return "ignorado"; }
  const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null;
  const metodo = await metodoReal(s);
  const { data, error } = await sbAdmin().rpc("cumprir_compra", {
    p_compra: compraId, p_referencia: pi, p_metodo: metodo, p_valor_cent: s.amount_total ?? -1, p_moeda: s.currency ?? "",
  });
  if (error) { log("falha ao cumprir a compra", { sessao: s.id, compra: compraId, erro: error.message }); throw new Error(error.message); }
  const r = data as Resultado;
  if (r === "valor_errado" || r === "sem_compra" || r === "pago_sem_site") log(`compra não cumprida: ${r}`, { sessao: s.id, compra: compraId, total: s.amount_total, moeda: s.currency });
  if (r === "ok") await revalidar(s.metadata?.site_id ?? null);
  return r;
}

// Multibanco: a sessão fecha com o pagamento ainda por fazer. Guardamos até quando a referência vale (a limpeza não apaga antes).
export async function sessaoAguardaPagamento(s: Stripe.Checkout.Session) {
  const compraId = s.metadata?.compra_id;
  if (!compraId) return;
  const ate = new Date(Date.now() + 8 * 86400000).toISOString();
  const { error } = await sbAdmin().from("compras").update({ expira_em: ate }).eq("id", compraId).eq("estado", "pendente");
  if (error) { log("não foi possível guardar o prazo da referência", { sessao: s.id, compra: compraId, erro: error.message }); throw new Error(error.message); }
}

// O pagamento assíncrono falhou (ex.: a referência Multibanco expirou sem pagamento).
export async function falharSessao(s: Stripe.Checkout.Session) {
  const compraId = s.metadata?.compra_id;
  if (!compraId) return;
  const { error } = await sbAdmin().from("compras").update({ estado: "falhado", expira_em: null }).eq("id", compraId).eq("estado", "pendente");
  if (error) { log("não foi possível marcar a compra como falhada", { sessao: s.id, compra: compraId, erro: error.message }); throw new Error(error.message); }
}

// A sessão expirou sem pagamento: a compra continua pendente, mas sem sessão ativa (o cliente pode pagar de novo em /conta).
export async function expirarSessao(s: Stripe.Checkout.Session) {
  const compraId = s.metadata?.compra_id;
  if (!compraId) return;
  const { error } = await sbAdmin().from("compras").update({ stripe_session_id: null, expira_em: null }).eq("id", compraId).eq("estado", "pendente").eq("stripe_session_id", s.id);
  if (error) { log("não foi possível fechar a sessão expirada", { sessao: s.id, compra: compraId, erro: error.message }); throw new Error(error.message); }
}

// Reembolso total: a compra passa a "reembolsado". (Parciais não mexem no estado.)
export async function reembolsar(c: Stripe.Charge) {
  if (!c.refunded) return;
  const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
  if (!pi) return;
  const { error } = await sbAdmin().from("compras").update({ estado: "reembolsado" }).eq("referencia", pi).neq("estado", "reembolsado");
  if (error) { log("não foi possível marcar o reembolso", { cobranca: c.id, erro: error.message }); throw new Error(error.message); }
}
