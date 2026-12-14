import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { utilizador, origemValida, origemDoPedido } from "@/lib/auth";
import { sbAdmin } from "@/lib/db";
import { stripeAtivo, modoTeste } from "@/lib/stripe";
import { sessaoParaCompra, ErroPagamento, codigoErro } from "@/lib/checkout";
import { RENOVACAO } from "@/lib/config";

export const dynamic = "force-dynamic";

// Renovar 12 meses (pagamento único). Só o dono; o valor vem de config.ts.
export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "stripe:renew", 5, 3600))) return NextResponse.json({ erro: "Demasiadas tentativas de renovação. Aguarde." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Entre na sua conta para renovar.", precisaLogin: true }, { status: 401 });
  if (!stripeAtivo() || !modoTeste()) return NextResponse.json({ erro: "O checkout está limitado ao ambiente Stripe de testes.", emPreparacao: true }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const siteId = String(b?.siteId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(siteId)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 400 });
  try {
    const sb = sbAdmin();
    const { data: d } = await sb.from("sites_donos").select("site_id, dono_id, email_conta, sites(nome, estado)").eq("site_id", siteId).maybeSingle();
    const dono: any = d;
    if (!dono || dono.dono_id !== u.id) return NextResponse.json({ erro: "Site não encontrado nesta conta." }, { status: 404 });
    const site = Array.isArray(dono.sites) ? dono.sites[0] : dono.sites;
    if (site?.estado === "pendente") return NextResponse.json({ erro: "Este site ainda não foi pago." }, { status: 409 });
    // Reutiliza a compra de renovação pendente, se houver (evita encher o histórico de tentativas).
    let { data: c } = await sb.from("compras").select("id").eq("site_id", siteId).eq("dono_id", u.id).eq("tipo", "renovacao").in("estado", ["pendente", "falhado"]).order("criado_em", { ascending: false }).limit(1).maybeSingle();
    if (!c) {
      const ins = await sb.from("compras").insert({ site_id: siteId, dono_id: u.id, email_conta: dono.email_conta, tipo: "renovacao", estado: "pendente", metodo: "cartao", descricao: `Renovação ${site?.nome ?? "do site"} (12 meses)`, valor_cent: RENOVACAO * 100 }).select("id").single();
      if (ins.error || !ins.data) throw new Error("compras: " + (ins.error?.message ?? "sem resposta"));
      c = ins.data;
    }
    return NextResponse.json(await sessaoParaCompra((c as any).id, u, origemDoPedido(req)));
  } catch (e) {
    if (e instanceof ErroPagamento) return NextResponse.json({ erro: e.message }, { status: e.estado });
    console.error(`[stripe] renovação do site ${siteId}:`, (e as Error).message);
    return NextResponse.json({ erro: "Não foi possível abrir o pagamento. Tente outra vez.", codigo: codigoErro(e) }, { status: 500 });
  }
}
