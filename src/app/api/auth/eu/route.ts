import { NextResponse } from "next/server";
import { utilizador } from "@/lib/auth";

// Usado pelo topo para mostrar o avatar. Nunca fica em cache.
export const dynamic = "force-dynamic";

export async function GET() {
  const u = await utilizador();
  const cab = { "Cache-Control": "private, no-store" };
  if (!u) return NextResponse.json({ logado: false }, { headers: cab });
  return NextResponse.json({ logado: true, nome: u.nome, email: u.email, papel: u.papel }, { headers: cab });
}
