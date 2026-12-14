import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, modoTeste } from "@/lib/stripe";
import { cumprirSessao, sessaoAguardaPagamento, falharSessao, expirarSessao, reembolsar } from "@/lib/pagamentos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Recebe os avisos do Stripe. É AQUI (e só aqui) que um site passa a público depois de pago.
export async function POST(req: Request) {
  const segredo = process.env.STRIPE_WEBHOOK_SECRET;
  const assinatura = req.headers.get("stripe-signature");
  if (!process.env.STRIPE_SECRET_KEY || !segredo) {
    console.error("[stripe] webhook sem STRIPE_SECRET_KEY ou STRIPE_WEBHOOK_SECRET");
    return NextResponse.json({ erro: "Não configurado." }, { status: 500 });
  }
  if (!modoTeste()) {
    console.error("[stripe] webhook bloqueado: a aplicação está limitada ao Stripe Test Mode");
    return NextResponse.json({ erro: "Este endpoint só aceita a configuração Stripe de testes." }, { status: 400 });
  }
  if (!assinatura) return NextResponse.json({ erro: "Sem assinatura." }, { status: 400 });

  const corpo = await req.text(); // o corpo tem de ser o texto original, senão a assinatura não confere
  let ev: Stripe.Event;
  try { ev = stripe().webhooks.constructEvent(corpo, assinatura, segredo); }
  catch { return NextResponse.json({ erro: "Assinatura inválida." }, { status: 400 }); }
  if (ev.livemode) return NextResponse.json({ erro: "Este endpoint aceita apenas eventos Stripe de teste." }, { status: 400 });

  try {
    switch (ev.type) {
      case "checkout.session.completed": {
        const s = ev.data.object as Stripe.Checkout.Session;
        if (s.payment_status === "paid") await cumprirSessao(s);
        else await sessaoAguardaPagamento(s); // Multibanco: à espera de o cliente pagar
        break;
      }
      case "checkout.session.async_payment_succeeded":
        await cumprirSessao(ev.data.object as Stripe.Checkout.Session);
        break;
      case "checkout.session.async_payment_failed":
        await falharSessao(ev.data.object as Stripe.Checkout.Session);
        break;
      case "checkout.session.expired":
        await expirarSessao(ev.data.object as Stripe.Checkout.Session);
        break;
      case "charge.refunded":
        await reembolsar(ev.data.object as Stripe.Charge);
        break;
      default: break; // outros eventos: ignorar
    }
  } catch (e) {
    console.error(`[stripe] erro a tratar ${ev.type} (${ev.id}):`, (e as Error).message);
    return NextResponse.json({ erro: "Erro interno." }, { status: 500 }); // o Stripe volta a tentar
  }
  return NextResponse.json({ recebido: true });
}
