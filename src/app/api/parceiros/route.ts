import { NextResponse } from "next/server";
import { permitirPedido } from "@/lib/rateLimit";
import { db } from "@/lib/db";
import { origemValida } from "@/lib/auth";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  try {
    if (!(await permitirPedido(req, "partners:create", 3, 3600))) return NextResponse.json({ erro: "Demasiadas tentativas. Tente mais tarde." }, { status: 429 });
  } catch { return NextResponse.json({ erro: "Serviço temporariamente indisponível." }, { status: 503 }); }
  const b = await req.json().catch(() => ({}));
  if (b.consent !== true) return NextResponse.json({ erro: "É necessário aceitar a Política de Privacidade." }, { status: 400 });
  const nome = String(b.nome ?? "").trim().slice(0, 120);
  const email = String(b.email ?? "").trim().slice(0, 160);
  if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ erro: "Indique o nome e um email válido." }, { status: 400 });
  }
  try {
    await db.addParceiro({ nome, email, telefone: String(b.telefone ?? "").trim().slice(0, 40), canal: String(b.canal ?? "").trim().slice(0, 300) });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ erro: "Não foi possível guardar. Tente outra vez daqui a pouco." }, { status: 500 });
  }
}
