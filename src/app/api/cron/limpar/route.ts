import { NextResponse } from "next/server";
import { limparRascunhos } from "@/lib/rascunhos";

export const dynamic = "force-dynamic";

// Corre 1x por dia (vercel.json). A Vercel envia "Authorization: Bearer CRON_SECRET".
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get("authorization") !== `Bearer ${segredo}`) return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  try { return NextResponse.json(await limparRascunhos()); }
  catch (e) { console.error("[rascunho] limpeza falhou:", (e as Error).message); return NextResponse.json({ erro: "Falhou." }, { status: 500 }); }
}
