/* eslint-disable @typescript-eslint/no-explicit-any */
// Cria (ou reutiliza) a sessão de pagamento do Stripe para uma compra pendente. O valor vem sempre da base de dados, nunca do cliente.
import type Stripe from "stripe";
import { sbAdmin } from "./db";
import { stripe } from "./stripe";

// Categoria curta do erro para mostrar ao cliente e ajudar a perceber de que lado falhou (sem detalhes internos nem chaves).
export function codigoErro(e: unknown): string {
  const x = e as { type?: string; code?: string; message?: string; param?: string };
  // Pedidos recusados pelo Stripe: a mensagem diz que parâmetro falhou (não leva chaves). Outros tipos só mostram a categoria.
  if (x?.type === "StripeInvalidRequestError") return `stripe:${x.code ?? "pedido_invalido"}${x.param ? ` [${x.param}]` : ""}: ${String(x.message ?? "").replace(/\s+/g, " ").slice(0, 160)}`;
  if (x?.type && String(x.type).startsWith("Stripe")) return `stripe:${x.code ?? x.type}`.slice(0, 60);
  if (/^bd:/.test(x?.message ?? "")) return "bd";
  return "interno";
}

export class ErroPagamento extends Error { constructor(m: string, public estado = 400) { super(m); } }

export async function sessaoParaCompra(compraId: string, u: { id: string; email: string }, origem: string): Promise<{ url: string }> {
  const sb = sbAdmin();
  const { data: c, error } = await sb.from("compras").select("id, site_id, dono_id, tipo, estado, descricao, valor_cent, moeda, stripe_session_id, expira_em").eq("id", compraId).maybeSingle();
  if (error) throw new Error("bd: " + error.message);
  // O dono é sempre a pessoa da sessão.
  if (!c || (c as any).dono_id !== u.id) throw new ErroPagamento("Compra não encontrada nesta conta.", 404);
  const k = c as any;
  if (k.estado === "pago") throw new ErroPagamento("Este pagamento já foi feito.", 409);
  if (k.estado === "reembolsado") throw new ErroPagamento("Esta compra foi reembolsada.", 409);
  if (!k.site_id) throw new ErroPagamento("Compra sem site associado.", 400);

  // Sessão ainda aberta e com tempo: reutiliza-a (o cliente volta ao mesmo pagamento).
  if (k.stripe_session_id && k.expira_em && new Date(k.expira_em).getTime() > Date.now() + 120000) {
    try {
      const s = await stripe().checkout.sessions.retrieve(k.stripe_session_id);
      if (s.status === "open" && s.url) return { url: s.url };
    } catch (e) { console.error("[stripe] não foi possível reutilizar a sessão", JSON.stringify({ compra: k.id, erro: (e as Error).message })); }
  }

  const { data: site } = await sb.from("sites").select("id, slug, tipo, estilo, estado").eq("id", k.site_id).maybeSingle();
  if (!site) throw new ErroPagamento("Site não encontrado.", 404);
  const st = site as any;
  if (k.tipo !== "renovacao" && st.estado === "suspenso") throw new ErroPagamento("Este site está suspenso. Fale connosco.", 409);

  const cancelar = k.tipo === "renovacao"
    ? `${origem}/conta/sites/${st.id}?pagamento=cancelado`
    : `${origem}/comprar/${encodeURIComponent(st.tipo)}?estilo=${encodeURIComponent(st.estilo ?? "moderno")}&pagamento=cancelado`;
  const expiraEm = Math.floor(Date.now() / 1000) + 31 * 60; // o Stripe exige pelo menos 30 minutos
  const base: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    locale: "pt",
    customer_email: u.email,
    client_reference_id: st.id,
    line_items: [{ quantity: 1, price_data: { currency: String(k.moeda ?? "EUR").toLowerCase(), unit_amount: k.valor_cent, tax_behavior: "inclusive", product_data: { name: String(k.descricao).slice(0, 250), tax_code: process.env.STRIPE_TAX_CODE || "txcd_10000000" } } }],
    metadata: { site_id: st.id, compra_id: k.id, tipo: k.tipo, user_id: u.id },
    payment_intent_data: { metadata: { site_id: st.id, compra_id: k.id, tipo: k.tipo } },
    success_url: `${origem}/comprar/sucesso?s={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelar,
    expires_at: expiraEm,
  };
  // Métodos dinâmicos: o Stripe mostra o que estiver ativo no Dashboard. (A referência Multibanco vale 7 dias, prazo fixo do Stripe.)
  const s = await stripe().checkout.sessions.create(base);
  if (!s.url) throw new Error("O Stripe não devolveu o endereço de pagamento.");
  const up = await sb.from("compras").update({ stripe_session_id: s.id, expira_em: new Date(expiraEm * 1000).toISOString() }).eq("id", k.id);
  if (up.error) console.error("[stripe] sessão criada mas não guardada na compra", JSON.stringify({ compra: k.id, sessao: s.id, erro: up.error.message }));
  return { url: s.url };
}
