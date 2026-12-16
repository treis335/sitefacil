import { NextResponse } from "next/server";
import { autenticarIntegracaoLeitura, registarPedidoIntegracao } from "@/lib/integracaoApi";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await autenticarIntegracaoLeitura(_req, "propostas:read");
  if (auth.resposta) return auth.resposta;
  const { sb, integracao } = auth;
  const { id } = await params;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    await registarPedidoIntegracao(sb, integracao.id, 404);
    return NextResponse.json({ erro: "Proposta não encontrada." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const { data, error } = await sb.from("propostas_sites")
    .select("id,estado,expira_em,created_at,claimed_site_id")
    .eq("id", id)
    .eq("integracao_id", integracao.id)
    .maybeSingle();

  if (error) {
    await registarPedidoIntegracao(sb, integracao.id, 503);
    return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  if (!data) {
    await registarPedidoIntegracao(sb, integracao.id, 404);
    return NextResponse.json({ erro: "Proposta não encontrada." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  await registarPedidoIntegracao(sb, integracao.id, 200);
  return NextResponse.json({
    id: data.id,
    estado: data.estado,
    criadaEm: data.created_at,
    expiraEm: data.expira_em,
    convertida: data.estado === "reclamada",
    siteCriado: Boolean(data.claimed_site_id),
  }, { headers: { "Cache-Control": "no-store" } });
}
