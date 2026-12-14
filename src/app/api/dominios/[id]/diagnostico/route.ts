import { NextResponse } from "next/server";
import { utilizador, origemValida } from "@/lib/auth";
import { permitirPedido } from "@/lib/rateLimit";
import { diagnosticarDominioProprio } from "@/lib/dominios/diagnostico";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!origemValida(req)) {
    return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  }

  const u = await utilizador();
  if (!u) {
    return NextResponse.json({ erro: "Entre na sua conta para consultar o domínio." }, { status: 401 });
  }

  try {
    if (!(await permitirPedido(req, "domains:diagnostics", 5, 60))) {
      return NextResponse.json({ erro: "Demasiadas consultas. Aguarde um minuto." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 });
  }

  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ erro: "Domínio não encontrado." }, { status: 404 });
  }

  const { data: dominio, error } = await u.sb
    .from("dominios")
    .select("id, dominio, fornecedor_dominio_id, estado")
    .eq("id", id)
    .eq("utilizador_id", u.id)
    .maybeSingle();

  if (error || !dominio) {
    return NextResponse.json({ erro: "Domínio não encontrado." }, { status: 404 });
  }

  if (!dominio.fornecedor_dominio_id) {
    return NextResponse.json({
      erro: "Este domínio ainda não tem um registo confirmado no fornecedor.",
      estado: dominio.estado,
    }, { status: 409 });
  }

  try {
    const diagnostico = await diagnosticarDominioProprio(
      dominio.dominio,
      dominio.fornecedor_dominio_id,
    );
    return NextResponse.json(diagnostico, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (erro) {
    console.error(
      "[dominios] diagnóstico falhou:",
      erro instanceof Error ? erro.message : "erro desconhecido",
    );
    return NextResponse.json({
      erro: "Não foi possível concluir o diagnóstico. Tente novamente mais tarde.",
    }, { status: 502 });
  }
}
