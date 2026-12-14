import { NextResponse } from "next/server";
import { db, sbAdmin } from "@/lib/db";
import { utilizador, origemValida } from "@/lib/auth";
import { permitirPedido } from "@/lib/rateLimit";
import { limparDados } from "@/lib/dadosSite";
import { limparTextos } from "@/lib/textos";
import { getTipo, getEstilo } from "@/lib/negocios";
import { novoTokenProposta, hashTokenProposta } from "@/lib/propostas";
import { SITE_URL } from "@/lib/config";
import type { SiteData } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "propostas:create", 20, 3600))) {
      return NextResponse.json({ erro: "Demasiadas propostas. Tente mais tarde." }, { status: 429 });
    }
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }

  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Entre na sua conta." }, { status: 401 });
  if (u.papel !== "parceiro" && u.papel !== "admin") {
    return NextResponse.json({ erro: "Apenas parceiros e administradores podem criar propostas." }, { status: 403 });
  }
  const raw = await req.text();
  if (raw.length > 30_000) return NextResponse.json({ erro: "Pedido demasiado grande." }, { status: 413 });
  const b = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!b || typeof b !== "object" || Array.isArray(b) || typeof b.tipo !== "string" || !getTipo(b.tipo)) {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }
  const validacao = limparDados(b);
  if ("erro" in validacao) return NextResponse.json({ erro: validacao.erro }, { status: 400 });

  let parceiroRef = "";
  try {
    if (u.papel === "parceiro") {
      if (!u.codigoRef) return NextResponse.json({ erro: "A sua conta ainda não tem código de parceiro." }, { status: 409 });
      const parceiro = await db.parceiroPorCodigo(u.codigoRef);
      if (!parceiro || parceiro.id !== u.id) return NextResponse.json({ erro: "O código de parceiro não está ativo." }, { status: 403 });
      parceiroRef = u.codigoRef;
    } else if (typeof b.parceiroRef === "string" && b.parceiroRef.trim()) {
      const codigo = b.parceiroRef.trim().toLowerCase();
      const parceiro = await db.parceiroPorCodigo(codigo);
      if (!parceiro) return NextResponse.json({ erro: "O código de parceiro indicado não existe ou não está ativo." }, { status: 400 });
      parceiroRef = codigo;
    }
  } catch {
    return NextResponse.json({ erro: "Não foi possível validar o parceiro." }, { status: 503 });
  }

  const dadosSite: SiteData = {
    tipo: b.tipo,
    ...validacao.valor,
    descricao: typeof b.descricao === "string" ? b.descricao.replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, 1000) : "",
    estilo: getEstilo(validacao.valor.estilo),
    textos: limparTextos(b.textos),
    // Imagens só podem ser adicionadas pelo titular depois de reclamar o site.
    imagens: {},
    ref: parceiroRef,
  };
  const token = novoTokenProposta();
  const expiraEm = new Date(Date.now() + 7 * 86400000).toISOString();
  const { data, error } = await sbAdmin().from("propostas_sites").insert({
    token_hash: hashTokenProposta(token),
    dados_site: dadosSite,
    parceiro_ref: parceiroRef,
    criado_por: u.id,
    origem: "manual",
    estado: "ativa",
    expira_em: expiraEm,
  }).select("id,expira_em").single();
  if (error || !data) {
    console.error("[propostas] criação falhou:", error?.message ?? "sem resposta");
    return NextResponse.json({ erro: "Não foi possível criar a proposta." }, { status: 503 });
  }
  return NextResponse.json({
    id: data.id,
    url: SITE_URL.replace(/\/+$/, "") + "/proposta/" + token,
    expiraEm: data.expira_em,
    diasValidade: 7,
  }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
