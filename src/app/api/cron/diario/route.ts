import { NextResponse } from "next/server";
import { limparRascunhos } from "@/lib/rascunhos";
import { cicloDiario } from "@/lib/ciclo";
import { limparDadosTitularExpirados } from "@/lib/dominios/dadosTitularStorage";
import { limparPropostasExpiradas, limparLogsPropostasIntegracoes } from "@/lib/propostas";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Corre 1x por dia (vercel.json): limpa rascunhos e dados pessoais temporários expirados,
// além de executar o ciclo diário de avisos. A Vercel envia "Authorization: Bearer CRON_SECRET".
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get("authorization") !== `Bearer ${segredo}`) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const [rascunhos, ciclo, dadosTitular, propostas, logsIntegracoes] = await Promise.allSettled([
    limparRascunhos(),
    cicloDiario(),
    limparDadosTitularExpirados(),
    limparPropostasExpiradas(),
    limparLogsPropostasIntegracoes(),
  ]);

  const falhou = [rascunhos, ciclo, dadosTitular, propostas, logsIntegracoes].some((resultado) => resultado.status === "rejected");

  if (rascunhos.status === "rejected") {
    console.error("[cron] limpeza de rascunhos falhou:", String(rascunhos.reason?.message ?? rascunhos.reason));
  }
  if (ciclo.status === "rejected") {
    console.error("[cron] ciclo diário falhou:", String(ciclo.reason?.message ?? ciclo.reason));
  }
  if (dadosTitular.status === "rejected") {
    console.error("[cron] limpeza de dados temporários de titular falhou:", String(dadosTitular.reason?.message ?? dadosTitular.reason));
  }
  if (logsIntegracoes.status === "rejected") {
    console.error("[cron] limpeza de logs de integrações falhou:", String(logsIntegracoes.reason?.message ?? logsIntegracoes.reason));
  }
  if (propostas.status === "rejected") {
    console.error("[cron] limpeza de propostas expiradas falhou:", String(propostas.reason?.message ?? propostas.reason));
  }

  return NextResponse.json({
    rascunhos: rascunhos.status === "fulfilled" ? rascunhos.value : "falhou",
    ciclo: ciclo.status === "fulfilled" ? ciclo.value : "falhou",
    dadosTitular: dadosTitular.status === "fulfilled" ? dadosTitular.value : "falhou",
    propostas: propostas.status === "fulfilled" ? propostas.value : "falhou",
    logsIntegracoes: logsIntegracoes.status === "fulfilled" ? logsIntegracoes.value : "falhou",
  }, { status: falhou ? 500 : 200 });
}
