import { NextResponse } from "next/server";
import { autenticarIntegracaoLeitura, registarPedidoIntegracao } from "@/lib/integracaoApi";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await autenticarIntegracaoLeitura(_req, "prospeccao:read");
  if (auth.resposta) return auth.resposta;
  const { sb, integracao } = auth;
  const { id } = await params;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    await registarPedidoIntegracao(sb, integracao.id, 404);
    return NextResponse.json({ erro: "Oportunidade não encontrada." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const { data, error } = await sb.from("prospeccao_leads")
    .select("id,estado,criado_em,atualizado_em,proposta_id")
    .eq("id", id)
    .eq("origem_integracao_id", integracao.id)
    .maybeSingle();

  if (error) {
    await registarPedidoIntegracao(sb, integracao.id, 503);
    return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  if (!data) {
    await registarPedidoIntegracao(sb, integracao.id, 404);
    return NextResponse.json({ erro: "Oportunidade não encontrada." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  let demonstracao: { estado: string; criadaEm: string; expiraEm: string } | null = null;
  if (data.proposta_id) {
    const { data: proposta, error: erroProposta } = await sb.from("propostas_sites")
      .select("estado,created_at,expira_em")
      .eq("id", data.proposta_id)
      .eq("integracao_id", integracao.id)
      .maybeSingle();
    if (erroProposta) {
      await registarPedidoIntegracao(sb, integracao.id, 503);
      return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    if (proposta) demonstracao = {
      estado: proposta.estado,
      criadaEm: proposta.created_at,
      expiraEm: proposta.expira_em,
    };
  }

  await registarPedidoIntegracao(sb, integracao.id, 200);
  return NextResponse.json({
    id: data.id,
    estado: data.estado,
    criadaEm: data.criado_em,
    atualizadaEm: data.atualizado_em,
    demonstracao,
  }, { headers: { "Cache-Control": "no-store" } });
}
