import { NextResponse } from "next/server";
import { utilizador, origemValida } from "@/lib/auth";
import { permitirPedido } from "@/lib/rateLimit";
import {
  guardarDadosTitularTemporarios,
  obterDadosTitularTemporarios,
  removerDadosTitularTemporarios,
} from "@/lib/dominios/dadosTitularStorage";
import { criarCustomerTitularSandbox, fornecedorDominiosSandboxConfigurado } from "@/lib/dominios/openprovider";
import type { DadosTitularDominio } from "@/lib/dominios/dadosTitular";
import { operacoesCustomerConfiguradas } from "@/lib/dominios/customerOperationStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!origemValida(req)) {
    return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  }

  const u = await utilizador();
  if (!u) {
    return NextResponse.json({ erro: "Entre na sua conta para continuar." }, { status: 401 });
  }

  try {
    if (!(await permitirPedido(req, "domains:registrant", 3, 60))) {
      return NextResponse.json({ erro: "Demasiados pedidos. Aguarde um minuto." }, { status: 429 });
    }
  } catch {
    return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 });
  }

  const { id } = await params;
  if (!UUID.test(id)) {
    return NextResponse.json({ erro: "Domínio não encontrado." }, { status: 404 });
  }

  const { data: dominio, error } = await u.sb
    .from("dominios")
    .select("id, dominio, estado")
    .eq("id", id)
    .eq("utilizador_id", u.id)
    .maybeSingle();

  if (error || !dominio) {
    return NextResponse.json({ erro: "Domínio não encontrado." }, { status: 404 });
  }

  if (dominio.estado !== "a_registar") {
    return NextResponse.json({ erro: "Este domínio não está disponível para preparar o titular." }, { status: 409 });
  }

  const extensao = dominio.dominio.endsWith(".pt")
    ? "pt"
    : dominio.dominio.endsWith(".com")
      ? "com"
      : null;

  if (!extensao) {
    return NextResponse.json({ erro: "Extensão de domínio não suportada." }, { status: 400 });
  }

  if (!fornecedorDominiosSandboxConfigurado() || !(await operacoesCustomerConfiguradas())) {
    return NextResponse.json({ erro: "O serviço de titularidade ainda não está preparado." }, { status: 503 });
  }

  const body = await req.json().catch(() => null) as { dados?: unknown; consentimentoTitular?: unknown } | null;
  if (!body || body.consentimentoTitular !== true) {
    return NextResponse.json({ erro: "É necessário autorizar o envio dos dados ao fornecedor." }, { status: 400 });
  }
  if (!body.dados || typeof body.dados !== "object" || Array.isArray(body.dados)) {
    return NextResponse.json({ erro: "Preencha os dados do titular." }, { status: 400 });
  }

  try {
    await guardarDadosTitularTemporarios(id, u.id, body.dados as DadosTitularDominio);
    const dados = await obterDadosTitularTemporarios(id, u.id);
    if (!dados) {
      return NextResponse.json({ erro: "Não foi possível validar os dados do titular." }, { status: 422 });
    }

    const resultado = await criarCustomerTitularSandbox(dados, id, extensao, u.id);
    await removerDadosTitularTemporarios(id);

    return NextResponse.json({
      sucesso: true,
      estado: "titular_confirmado",
      recuperado: resultado.recuperado,
    }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    console.error("[dominios] preparação do titular falhou.");
    return NextResponse.json({
      erro: "Não foi possível confirmar o titular neste momento. Os dados ficam cifrados temporariamente para permitir uma tentativa segura.",
      estado: "pendente_reconciliacao",
    }, {
      status: 409,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
}
