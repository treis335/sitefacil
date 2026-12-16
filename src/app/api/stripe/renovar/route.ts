import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { utilizador, origemValida, origemDoPedido } from "@/lib/auth";
import { sbAdmin } from "@/lib/db";
import { stripeAtivo, modoTeste } from "@/lib/stripe";
import { sessaoParaCompra, ErroPagamento, codigoErro } from "@/lib/checkout";

export const dynamic = "force-dynamic";

// Renovar 12 meses (pagamento único). Só o dono; o valor vem do contrato comercial bloqueado.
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
    const { data: contratoAtual, error: erroContrato } = await sb
      .from("contratos_comerciais")
      .select("id, ambiente_teste, estado, preco_renovacao_total_cent, moeda")
      .eq("site_id", siteId)
      .eq("cliente_id", u.id)
      .eq("estado", "ativo")
      .maybeSingle();
    if (erroContrato || !contratoAtual) throw new ErroPagamento("Não foi possível confirmar o contrato e o preço anual deste site.", 409);
    if (contratoAtual.ambiente_teste === true && !modoTeste()) {
      throw new ErroPagamento("Este site pertence ao ambiente de testes e não pode ser renovado em produção. Contacte o apoio.", 409);
    }

    // A RPC serializa por site, reutiliza tentativas pendentes e lê o preço do contrato;
    // nenhum valor de renovação é calculado ou aceite a partir do browser.
    const { data, error: erroCompra } = await sb.rpc("reservar_compra_renovacao_comercial", {
      p_site: siteId,
      p_dono: u.id,
      p_email: dono.email_conta,
      p_descricao: `Renovação ${site?.nome ?? "do site"} (12 meses)`,
    });
    if (erroCompra) throw new Error("contrato_comercial: " + erroCompra.message);
    const reserva = (Array.isArray(data) ? data[0] : data) as any;
    if (reserva?.erro === "sem_contrato") {
      return NextResponse.json({ erro: "Este site ainda não tem um contrato comercial ativo. Contacte o apoio para verificarmos o registo." }, { status: 409 });
    }
    if (reserva?.erro === "sem_permissao") return NextResponse.json({ erro: "Site não encontrado nesta conta." }, { status: 404 });
    if (typeof reserva?.compra_id !== "string" || !Number.isSafeInteger(reserva?.valor_cent) || reserva.valor_cent <= 0 || reserva.moeda !== "EUR") {
      throw new Error("A reserva de renovação devolveu dados inválidos.");
    }
    return NextResponse.json({
      ...(await sessaoParaCompra(reserva.compra_id, u, origemDoPedido(req))),
      valorCent: reserva.valor_cent,
      moeda: reserva.moeda,
    });
  } catch (e) {
    if (e instanceof ErroPagamento) return NextResponse.json({ erro: e.message }, { status: e.estado });
    console.error(`[stripe] renovação do site ${siteId}:`, (e as Error).message);
    return NextResponse.json({ erro: "Não foi possível abrir o pagamento. Tente outra vez.", codigo: codigoErro(e) }, { status: 500 });
  }
}
