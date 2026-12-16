import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";
import IntegracoesAdmin from "./IntegracoesAdmin";

export const dynamic = "force-dynamic";

export default async function IntegracoesPage() {
  await exigirAdmin();
  const sb = sbAdmin();
  const [integracoesResult, logsResult] = await Promise.all([
    sb.from("propostas_integracoes")
      .select("id,nome,key_prefixo,scopes,parceiro_ref,limite_hora,ativo,ultimo_uso_em,criado_em")
      .order("criado_em", { ascending: false }).limit(200),
    sb.from("propostas_integracoes_logs")
      .select("integracao_id,http_status,criado_em")
      .gte("criado_em", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order("criado_em", { ascending: false }).limit(5000),
  ]);

  const estatisticas: Record<string, { pedidos24h: number; erros24h: number; pedidos7d: number; erros7d: number }> = {};
  const agora = Date.now();
  for (const log of logsResult.data ?? []) {
    const stats = estatisticas[log.integracao_id] ??= { pedidos24h: 0, erros24h: 0, pedidos7d: 0, erros7d: 0 };
    const erro = log.http_status >= 400;
    stats.pedidos7d++;
    if (erro) stats.erros7d++;
    if (agora - new Date(log.criado_em).getTime() <= 24 * 60 * 60 * 1000) {
      stats.pedidos24h++;
      if (erro) stats.erros24h++;
    }
  }

  return (
    <>
      <div className="pseccao"><h2>Integrações e API</h2><span>Chaves de acesso externas</span></div>
      {integracoesResult.error ? (
        <div className="palerta mau">Não foi possível carregar as integrações. Execute primeiro a migration de integrações no Supabase.</div>
      ) : (
        <IntegracoesAdmin
          integracoes={integracoesResult.data ?? []}
          estatisticas={estatisticas}
          logsIndisponiveis={Boolean(logsResult.error)}
          logsLimitados={(logsResult.data?.length ?? 0) >= 5000}
        />
      )}
    </>
  );
}
