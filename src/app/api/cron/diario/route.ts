import { NextResponse } from "next/server";
import { limparRascunhos } from "@/lib/rascunhos";
import { cicloDiario } from "@/lib/ciclo";
import { limparDadosTitularExpirados } from "@/lib/dominios/dadosTitularStorage";
import { limparPropostasExpiradas, limparLogsPropostasIntegracoes } from "@/lib/propostas";
import { sincronizarConversoesLeads } from "@/lib/prospeccaoConversoes";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type ResultadoTarefa = PromiseSettledResult<unknown>;

function estadoTarefa(resultado: ResultadoTarefa) {
  return resultado.status === "fulfilled" ? "concluida" : "falhou";
}

function registarFalha(nome: string, resultado: ResultadoTarefa) {
  if (resultado.status !== "rejected") return;
  const erro = resultado.reason instanceof Error ? resultado.reason.message : String(resultado.reason);
  console.error(JSON.stringify({ evento: "cron_tarefa_falhou", tarefa: nome, erro }));
}

// Corre 1x por dia (vercel.json). O resumo permite monitorização automática sem expor
// segredos nem detalhes internos dos erros na resposta HTTP.
export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || req.headers.get("authorization") !== `Bearer ${segredo}`) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const executadoEm = new Date().toISOString();
  const inicio = Date.now();

  const [rascunhos, ciclo, dadosTitular, propostas, logsIntegracoes, conversoesLeads] = await Promise.allSettled([
    limparRascunhos(),
    cicloDiario(),
    limparDadosTitularExpirados(),
    limparPropostasExpiradas(),
    limparLogsPropostasIntegracoes(),
    sincronizarConversoesLeads(),
  ]);

  const resultados = [
    ["limparRascunhos", rascunhos],
    ["cicloDiario", ciclo],
    ["limparDadosTitularExpirados", dadosTitular],
    ["limparPropostasExpiradas", propostas],
    ["limparLogsPropostasIntegracoes", logsIntegracoes],
    ["sincronizarConversoesLeads", conversoesLeads],
  ] as const;

  for (const [nome, resultado] of resultados) registarFalha(nome, resultado);

  const tarefas = Object.fromEntries(
    resultados.map(([nome, resultado]) => [nome, { estado: estadoTarefa(resultado) }]),
  );
  const falhou = resultados.some(([, resultado]) => resultado.status === "rejected");

  return NextResponse.json({
    ok: !falhou,
    executadoEm,
    duracaoMs: Date.now() - inicio,
    tarefas,
    // Mantém os campos existentes para não quebrar consumidores do endpoint.
    rascunhos: rascunhos.status === "fulfilled" ? rascunhos.value : "falhou",
    ciclo: ciclo.status === "fulfilled" ? ciclo.value : "falhou",
    dadosTitular: dadosTitular.status === "fulfilled" ? dadosTitular.value : "falhou",
    propostas: propostas.status === "fulfilled" ? propostas.value : "falhou",
    logsIntegracoes: logsIntegracoes.status === "fulfilled" ? logsIntegracoes.value : "falhou",
    conversoesLeads: conversoesLeads.status === "fulfilled" ? conversoesLeads.value : "falhou",
  }, { status: falhou ? 500 : 200 });
}
