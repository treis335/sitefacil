/* eslint-disable @typescript-eslint/no-explicit-any */
// Checkout idempotente: uma reserva SQL por compra e uma chave Stripe estável por tentativa.
import type Stripe from "stripe";
import { sbAdmin } from "./db";
import { stripe } from "./stripe";
import { decidirCheckout } from "./checkoutPolicy";

export function codigoErro(e: unknown): string {
  const x = e as { type?: string; code?: string; message?: string; param?: string };
  if (x?.type === "StripeInvalidRequestError") return `stripe:${x.code ?? "pedido_invalido"}${x.param ? ` [${x.param}]` : ""}: ${String(x.message ?? "").replace(/\s+/g, " ").slice(0, 160)}`;
  if (x?.type && String(x.type).startsWith("Stripe")) return `stripe:${x.code ?? x.type}`.slice(0, 60);
  if (/^bd:/.test(x?.message ?? "")) return "bd";
  return "interno";
}

export class ErroPagamento extends Error { constructor(m: string, public estado = 400) { super(m); } }

type Reserva = {
  id: string;
  numero: number;
  chave_idempotencia: string;
  stripe_session_id: string | null;
  estado: "criando" | "aberta" | "aguarda_pagamento";
  criado_em: string;
};

async function reservar(compraId: string): Promise<Reserva> {
  const { data, error } = await sbAdmin().rpc("reservar_checkout", { p_compra: compraId });
  if (error) throw new Error("bd: " + error.message);
  const r = data as any;
  if (!r || r.erro === "sem_compra") throw new ErroPagamento("Compra não encontrada.", 404);
  if (r.erro === "ja_pago") throw new ErroPagamento("Este pagamento já foi feito.", 409);
  if (r.erro === "reembolsado") throw new ErroPagamento("Esta compra foi reembolsada.", 409);
  return r as Reserva;
}

async function expirarTentativa(compraId: string, sessaoId: string) {
  const { data, error } = await sbAdmin().rpc("atualizar_checkout_estado", {
    p_compra: compraId, p_sessao: sessaoId, p_estado: "expirada", p_expira: null,
  });
  if (error) throw new Error("bd: " + error.message);
  if (data !== true) throw new ErroPagamento("Estamos a sincronizar o estado do pagamento. Tente novamente dentro de instantes.", 503);
}

export async function sessaoParaCompra(compraId: string, u: { id: string; email: string }, origem: string): Promise<{ url: string }> {
  const sb = sbAdmin();
  const { data: c, error } = await sb.from("compras")
    .select("id, site_id, dono_id, tipo, estado, descricao, valor_cent, moeda")
    .eq("id", compraId).maybeSingle();
  if (error) throw new Error("bd: " + error.message);
  if (!c || (c as any).dono_id !== u.id) throw new ErroPagamento("Compra não encontrada nesta conta.", 404);
  const k = c as any;
  if (k.estado === "pago") throw new ErroPagamento("Este pagamento já foi feito.", 409);
  if (k.estado === "reembolsado") throw new ErroPagamento("Esta compra foi reembolsada.", 409);
  if (!k.site_id) throw new ErroPagamento("Compra sem site associado.", 400);

  const { data: site, error: erroSite } = await sb.from("sites")
    .select("id, slug, tipo, estilo, estado").eq("id", k.site_id).maybeSingle();
  if (erroSite) throw new Error("bd: " + erroSite.message);
  if (!site) throw new ErroPagamento("Site não encontrado.", 404);
  const st = site as any;
  if (k.tipo !== "renovacao" && st.estado === "suspenso") throw new ErroPagamento("Este site está suspenso. Fale connosco.", 409);

  let tentativa = await reservar(k.id);
  if (tentativa.estado === "aguarda_pagamento") {
    throw new ErroPagamento("O pagamento anterior ainda está a ser processado. Não inicie outro pagamento enquanto a referência estiver válida.", 409);
  }

  if (tentativa.stripe_session_id) {
    // Uma falha de rede ao consultar a sessão nunca autoriza criar outra cobrança.
    const sessao = await stripe().checkout.sessions.retrieve(tentativa.stripe_session_id);
    const acao = decidirCheckout({
      estado: tentativa.estado,
      sessaoId: tentativa.stripe_session_id,
      sessaoEstado: sessao.status,
      sessaoUrl: sessao.url,
      criadoEm: tentativa.criado_em,
    });
    if (acao === "reutilizar" && sessao.url) return { url: sessao.url };
    if (acao === "aguardar") {
      if (sessao.status === "complete" && sessao.payment_status !== "paid") {
        const ate = new Date(Date.now() + 8 * 86400000).toISOString();
        const { data: atualizada, error: erroEstado } = await sb.rpc("atualizar_checkout_estado", {
          p_compra: k.id, p_sessao: sessao.id, p_estado: "aguarda_pagamento", p_expira: ate,
        });
        if (erroEstado) throw new Error("bd: " + erroEstado.message);
        if (atualizada !== true) throw new ErroPagamento("Estamos a sincronizar o estado do pagamento. Tente novamente dentro de instantes.", 503);
      }
      throw new ErroPagamento("O Stripe está a confirmar o pagamento. Aguarde pela atualização do estado.", 409);
    }
    if (acao === "expirar") {
      await expirarTentativa(k.id, tentativa.stripe_session_id);
      tentativa = await reservar(k.id);
    } else {
      throw new ErroPagamento("Não foi possível confirmar o estado da tentativa anterior. Contacte o suporte antes de repetir o pagamento.", 503);
    }
  }

  const acao = decidirCheckout({
    estado: tentativa.estado,
    sessaoId: tentativa.stripe_session_id,
    sessaoEstado: null,
    sessaoUrl: null,
    criadoEm: tentativa.criado_em,
  });
  if (acao !== "criar") {
    throw new ErroPagamento("Esta tentativa necessita de reconciliação antes de poder abrir outro pagamento.", 503);
  }

  const cancelar = k.tipo === "renovacao"
    ? `${origem}/conta/sites/${st.id}?pagamento=cancelado`
    : `${origem}/comprar/${encodeURIComponent(st.tipo)}?estilo=${encodeURIComponent(st.estilo ?? "moderno")}&pagamento=cancelado`;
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
  };

  // Guarda o primeiro payload; chamadas concorrentes e retries reutilizam exatamente os mesmos parâmetros.
  const { data: parametros, error: erroParametros } = await sb.rpc("parametros_checkout", {
    p_tentativa: tentativa.id, p_compra: k.id, p_parametros: base,
  });
  if (erroParametros) throw new Error("bd: " + erroParametros.message);
  if (!parametros) throw new ErroPagamento("A tentativa mudou de estado. Atualize a página antes de tentar novamente.", 409);

  // A mesma tentativa usa sempre a mesma chave e o mesmo snapshot de parâmetros.
  const s = await stripe().checkout.sessions.create(parametros as Stripe.Checkout.SessionCreateParams, {
    idempotencyKey: tentativa.chave_idempotencia,
  });
  if (!s.url) throw new Error("O Stripe não devolveu o endereço de pagamento.");
  const expiraEm = new Date((s.expires_at ?? Math.floor(Date.now() / 1000) + 86400) * 1000).toISOString();
  const { data: associada, error: erroAssociacao } = await sb.rpc("associar_checkout_sessao", {
    p_tentativa: tentativa.id, p_compra: k.id, p_sessao: s.id, p_expira: expiraEm,
  });
  if (erroAssociacao) throw new Error("bd: " + erroAssociacao.message);
  if (associada !== true) {
    // A compra pode ter sido paga por outra tentativa durante a criação desta sessão.
    try {
      const atual = await stripe().checkout.sessions.retrieve(s.id);
      if (atual.status === "open") await stripe().checkout.sessions.expire(s.id);
    } catch (e) {
      console.error("[stripe] não foi possível encerrar uma sessão criada após mudança de estado", JSON.stringify({ compra: k.id, sessao: s.id, erro: (e as Error).message }));
    }
    throw new ErroPagamento("A compra já mudou de estado. Atualize a página antes de tentar novamente.", 409);
  }
  return { url: s.url };
}
