import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { utilizador, origemValida } from "@/lib/auth";
import { adminAtual } from "@/lib/admin";
import { permitirPedido } from "@/lib/rateLimit";
import { criarPropostaPrivada } from "@/lib/propostas";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "propostas:create", 20, 3600))) {
      return NextResponse.json({ erro: "Demasiadas propostas. Tente mais tarde." }, { status: 429 });
    }
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }

  const [u, admin] = await Promise.all([utilizador(), adminAtual()]);
  const adminAutorizado = !!admin;
  const parceiroAutorizado = !adminAutorizado && u?.papel === "parceiro";
  if (!adminAutorizado && !parceiroAutorizado) {
    return NextResponse.json({ erro: u ? "Apenas parceiros e administradores podem criar propostas." : "Entre na sua conta." }, { status: u ? 403 : 401 });
  }
  const raw = await req.text();
  if (raw.length > 30_000) return NextResponse.json({ erro: "Pedido demasiado grande." }, { status: 413 });
  const b = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  if (!b || typeof b !== "object" || Array.isArray(b)) return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });

  let parceiroRef = "";
  try {
    if (parceiroAutorizado) {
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

  try {
    const criadoPor = parceiroAutorizado ? u!.id : admin?.via === "conta" ? admin.id ?? null : null;
    const proposta = await criarPropostaPrivada(b, { parceiroRef, criadoPor, origem: "manual" });
    return NextResponse.json(proposta, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const mensagem = (e as Error).message;
    const codigo = mensagem === "Não foi possível criar a proposta." ? 503 : 400;
    return NextResponse.json({ erro: mensagem }, { status: codigo });
  }
}
