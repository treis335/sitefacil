import { NextResponse } from "next/server";
import { utilizador, origemValida } from "@/lib/auth";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  const u = await utilizador();
  if (!u) return NextResponse.json({ erro: "Inicie sessão." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const nome = String(b.nome ?? "").replace(/\s+/g, " ").trim();
  if (nome.length > 80) return NextResponse.json({ erro: "O nome é demasiado longo." }, { status: 400 });
  const { error } = await u.sb.from("perfis").update({ nome }).eq("id", u.id);
  if (error) return NextResponse.json({ erro: "Não foi possível guardar." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
