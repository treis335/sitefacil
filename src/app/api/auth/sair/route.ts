import { NextResponse } from "next/server";
import { sbSessao, authConfigurado, origemValida } from "@/lib/auth";

export async function POST(req: Request) {
  if (!origemValida(req)) return NextResponse.json({ erro: "Pedido inválido." }, { status: 403 });
  if (authConfigurado()) await sbSessao().auth.signOut();
  return NextResponse.json({ ok: true });
}
