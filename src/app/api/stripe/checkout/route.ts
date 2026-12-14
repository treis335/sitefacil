import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { utilizador, origemValida, origemDoPedido } from "@/lib/auth";
import { sbAdmin } from "@/lib/db";
import { stripeAtivo, modoTeste } from "@/lib/stripe";
import { sessaoParaCompra, ErroPagamento, codigoErro } from "@/lib/checkout";

export const dynamic = "force-dynamic";

// Pagar um site pendente. Recebe só o id do site; preço e dono vêm do servidor.
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "stripe:checkout", 10, 3600))) return NextResponse.json({ erro: "Demasiadas tentativas de pagamento. Aguarde." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Entre na sua conta para pagar.", precisaLogin: true }, { status: 401 });
  if (!stripeAtivo() || !modoTeste()) return NextResponse.json({ erro: "O checkout está limitado ao ambiente Stripe de testes.", emPreparacao: true }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const siteId = String(b?.siteId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(siteId)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });
  try {
    const { data: c } = await sbAdmin().from("compras").select("id").eq("site_id", siteId).eq("dono_id", u.id).eq("tipo", "site").in("estado", ["pendente", "falhado"]).order("criado_em", { ascending: false }).limit(1).maybeSingle();
    if (!c) return NextResponse.json({ erro: "Não há nenhum pagamento por fazer para este site." }, { status: 404 });
    return NextResponse.json(await sessaoParaCompra((c as any).id, u, origemDoPedido(req)));
  } catch (e) {
    if (e instanceof ErroPagamento) return NextResponse.json({ erro: e.message }, { status: e.estado });
    console.error(`[stripe] checkout do site ${siteId}:`, (e as Error).message);
    return NextResponse.json({ erro: "Não foi possível abrir o pagamento. Tente outra vez.", codigo: codigoErro(e) }, { status: 500 });
  }
}
