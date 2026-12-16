import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { utilizador, origemValida } from "@/lib/auth";
import { permitirPedido } from "@/lib/rateLimit";
import { db, sbAdmin } from "@/lib/db";
import { hashTokenProposta } from "@/lib/propostas";
import { slugify, slugAlternativo, RESERVADOS } from "@/lib/subdominio";
import { getTipo, getEstilo } from "@/lib/negocios";
import { limparTextos } from "@/lib/textos";
import { TERMOS_VERSAO } from "@/lib/config";
import { stripeAtivo, modoTeste } from "@/lib/stripe";
import type { SiteData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "propostas:claim", 5, 3600))) return NextResponse.json({ erro: "Demasiadas tentativas. Aguarde." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }

  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Entre na sua conta para continuar.", precisaLogin: true }, { status: 401 });
  if (!stripeAtivo()) return NextResponse.json({ erro: "Os pagamentos ainda não estão disponíveis. A proposta mantém-se guardada.", emPreparacao: true }, { status: 503 });
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/i.test(token)) return NextResponse.json({ erro: "Proposta inválida." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  if (b?.aceito !== true || b?.pedidoImediato !== true) return NextResponse.json({ erro: "É necessário aceitar os termos e confirmar o pedido de início imediato." }, { status: 400 });

  const hash = hashTokenProposta(token);
  const { data: reserva, error: erroReserva } = await sbAdmin().rpc("iniciar_reclamacao_proposta", {
    p_token_hash: hash,
    p_user_id: u.id,
  });
  if (erroReserva) {
    console.error("[propostas] reserva de conversão falhou:", erroReserva.message);
    return NextResponse.json({ erro: "Não foi possível reservar a proposta. Confirme se a atualização da base de dados já foi executada." }, { status: 503 });
  }
  if (!reserva) return NextResponse.json({ erro: "Proposta não encontrada." }, { status: 404 });
  if (reserva.estado === "reclamada") {
    if (reserva.claimed_by === u.id && reserva.claimed_site_id) return NextResponse.json({ siteId: reserva.claimed_site_id });
    return NextResponse.json({ erro: "Esta proposta já foi reclamada por outra pessoa." }, { status: 409 });
  }
  if (reserva.estado === "expirada") return NextResponse.json({ erro: "O prazo desta proposta terminou." }, { status: 410 });
  if (reserva.estado !== "a_converter" || reserva.claimed_by !== u.id) {
    return NextResponse.json({ erro: "Esta proposta está a ser reclamada. Aguarde dois minutos e tente novamente." }, { status: 409 });
  }

  const propostaId = String(reserva.id);
  const snapshot = reserva.dados_site as SiteData;
  if (!snapshot || !getTipo(snapshot.tipo)) return NextResponse.json({ erro: "Os dados desta proposta são inválidos." }, { status: 422 });
  const dados: SiteData = {
    ...snapshot,
    estilo: getEstilo(snapshot.estilo),
    textos: limparTextos(snapshot.textos),
    ref: typeof reserva.parceiro_ref === "string" ? reserva.parceiro_ref : "",
    termos: `${TERMOS_VERSAO}; pedido_inicio_imediato=sim; reconhecimento_perda_livre_resolucao_apos_execucao_total=sim; ${new Date().toISOString()}`,
  };

  try {
    let site = await db.sitePorProposta(propostaId);
    if (!site) {
      const base = slugify(dados.nome) || "site";
      let slug = base.length >= 3 && !RESERVADOS.has(base) ? base : slugAlternativo(base, randomBytes(4).toString("hex"));
      for (let i = 0; i < 5; i++) {
        if (await db.slugOcupado(slug)) slug = slugAlternativo(base, randomBytes(4).toString("hex"));
        else break;
      }
      try {
        site = await db.createSiteFromProposal(slug, dados, propostaId);
      } catch (e) {
        // A restrição única por proposta permite recuperar uma criação concorrente sem duplicar o site.
        site = await db.sitePorProposta(propostaId);
        if (!site) throw e;
      }
    }

    if (!(await db.donoRegistado(site.id))) await db.registarDono(site.id, u.email.toLowerCase(), u.id, new Date().toISOString());
    const contrato = await db.reservarContratoComercial(site.id, u.id, {
      ambienteTeste: modoTeste(),
    });
    if (!(await db.compraSiteRegistada(site.id))) {
      await db.registarCompra(
        site.id,
        u.email.toLowerCase(),
        `Site ${site.nome} (primeiro ano de serviço)`,
        contrato.precoPrimeiroAnoTotalCent,
        "cartao",
        u.id,
        {
          estado: "pendente",
          tipo: "site",
          contratoComercialId: contrato.id,
        },
      );
    }

    const { data: associado, error: erroAssociar } = await sbAdmin().rpc("associar_site_proposta", {
      p_id: propostaId, p_user_id: u.id, p_site_id: site.id,
    });
    if (erroAssociar || associado !== true) throw new Error(erroAssociar?.message ?? "Não foi possível associar o site à proposta.");
    const { data: concluido, error: erroFinal } = await sbAdmin().rpc("finalizar_reclamacao_proposta", {
      p_id: propostaId, p_user_id: u.id, p_site_id: site.id,
    });
    if (erroFinal || concluido !== true) throw new Error(erroFinal?.message ?? "Não foi possível concluir a conversão.");
    return NextResponse.json({ siteId: site.id }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[propostas] conversão falhou:", (e as Error).message);
    return NextResponse.json({ erro: "Não foi possível concluir agora. A proposta ficou reservada para si; volte a tentar dentro de dois minutos." }, { status: 503 });
  }
}
