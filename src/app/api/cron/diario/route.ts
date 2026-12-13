import { NextResponse } from "next/server";
import { limparRascunhos } from "@/lib/rascunhos";
import { cicloDiario } from "@/lib/ciclo";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Corre 1x por dia (vercel.json): apaga rascunhos antigos e envia os avisos de renovação. A Vercel envia "Authorization: Bearer CRON_SECRET".
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get("authorization") !== `Bearer ${segredo}`) return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  const [rascunhos, ciclo] = await Promise.allSettled([limparRascunhos(), cicloDiario()]);
  const falhou = rascunhos.status === "rejected" || ciclo.status === "rejected";
  if (rascunhos.status === "rejected") console.error("[cron] limpeza de rascunhos falhou:", String(rascunhos.reason?.message ?? rascunhos.reason));
  if (ciclo.status === "rejected") console.error("[cron] ciclo diário falhou:", String(ciclo.reason?.message ?? ciclo.reason));
  return NextResponse.json({
    rascunhos: rascunhos.status === "fulfilled" ? rascunhos.value : "falhou",
    ciclo: ciclo.status === "fulfilled" ? ciclo.value : "falhou",
  }, { status: falhou ? 500 : 200 });
}
