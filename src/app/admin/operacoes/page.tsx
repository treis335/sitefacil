import Link from "next/link";
import Ico from "@/components/Icones";
import { exigirAdmin } from "@/lib/admin";
import { listarRegisto } from "@/lib/dbAdmin";

const TAREFAS: Record<string, string> = {
  limparRascunhos: "Limpeza de rascunhos",
  cicloDiario: "Ciclo diário da plataforma",
  limparDadosTitularExpirados: "Dados de titularidade expirados",
  limparPropostasExpiradas: "Propostas expiradas",
  limparLogsPropostasIntegracoes: "Logs de integrações",
  sincronizarConversoesLeads: "Conversões de oportunidades",
};
const data = (valor: string) => new Date(valor).toLocaleString("pt-PT", {
  day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
});
const duracao = (ms: number) => ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`;

export default async function Operacoes() {
  await exigirAdmin();
  let execucoes: any[] = [];
  let falha = "";
  try {
    const registos = await listarRegisto(300);
    execucoes = registos.filter((r) => r.acao === "cron_diario");
  } catch (erro) {
    falha = erro instanceof Error ? erro.message : "Não foi possível consultar o histórico.";
  }
  const ultima = execucoes[0];
  const falhas = execucoes.filter((r) => r.detalhe?.ok === false).length;
  const tarefasComFalha = ultima ? Object.entries(ultima.detalhe?.tarefas ?? {}).filter(([, v]: any) => v?.estado === "falhou") : [];
  const stripeKey = process.env.STRIPE_SECRET_KEY ?? "";
  const configuracoes = [
    { nome: "Supabase", ok: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_KEY && process.env.SUPABASE_SERVICE_KEY), detalhe: "Ligação e chave de servidor configuradas" },
    { nome: "Cron diário", ok: Boolean(process.env.CRON_SECRET), detalhe: "Segredo de autenticação do agendador" },
    { nome: "Stripe", ok: Boolean(stripeKey && process.env.STRIPE_WEBHOOK_SECRET), detalhe: stripeKey.startsWith("sk_live_") ? "Chaves configuradas · modo live" : stripeKey.startsWith("sk_test_") ? "Chaves configuradas · modo de teste" : "Chaves de pagamento e webhook" },
    { nome: "Domínio base", ok: Boolean(process.env.NEXT_PUBLIC_ROOT_DOMAIN), detalhe: "Domínio principal da plataforma" },
  ];

  return (
    <>
      <section className="pboas">
        <span className="pboas-brilho" aria-hidden />
        <div>
          <p className="pboas-eyebrow">Administração · Autonomia</p>
          <h1>Centro de operações</h1>
          <p>Estado das automações e histórico de execução da plataforma.</p>
        </div>
        <Link href="/admin" className="btn btn-vidro"><Ico n="casa" size={18} />Voltar ao resumo</Link>
      </section>

      <div className="pstats">
        <div className="pstat"><span className="pstat-ic"><Ico n="relogio" size={20} /></span><b>03:30 UTC</b><span>execução diária prevista</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="atividade" size={20} /></span><b>{execucoes.length}</b><span>execuções registadas</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="escudo" size={20} /></span><b>{falhas}</b><span>execuções com falhas no histórico</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="check" size={20} /></span><b>{ultima ? (ultima.detalhe?.ok ? "OK" : "Atenção") : "—"}</b><span>última execução</span></div>
      </div>

      <div className="pseccao"><h2>Configuração do ambiente</h2></div>
      <div className="pgrid">
        {configuracoes.map((item) => (
          <article className="pcard reg" key={item.nome}>
            <div className="psite-topo"><h3>{item.nome}</h3><span className={`conta-badge ${item.ok ? "bom" : "mau"}`}>{item.ok ? "Configurado" : "Em falta"}</span></div>
            <p className="nota">{item.detalhe}</p>
          </article>
        ))}
      </div>
      <p className="nota">Estas verificações confirmam apenas a presença das variáveis de configuração. Não representam um teste de disponibilidade dos serviços externos.</p>

      <div className="pseccao"><h2>Estado atual</h2></div>
      <div className="pcard">
        {!ultima ? (
          <p className="nota">Ainda não existe uma execução registada. O primeiro registo será criado após a próxima execução diária.</p>
        ) : (
          <>
            <div className="psite-topo">
              <h3>{ultima.detalhe?.ok ? "Todas as tarefas concluídas" : "A execução terminou com falhas"}</h3>
              <span className={`conta-badge ${ultima.detalhe?.ok ? "bom" : "mau"}`}>{ultima.detalhe?.ok ? "Concluída" : "Requer atenção"}</span>
            </div>
            <p className="nota">Última execução: {data(ultima.detalhe?.executadoEm ?? ultima.quando)} · Duração: {duracao(Number(ultima.detalhe?.duracaoMs ?? 0))}</p>
            <ul className="conta-pedidos">
              {Object.entries(ultima.detalhe?.tarefas ?? {}).map(([chave, valor]: any) => (
                <li key={chave}>
                  <b>{TAREFAS[chave] ?? chave}</b>
                  <span className={`conta-badge ${valor?.estado === "concluida" ? "bom" : "mau"}`}>{valor?.estado === "concluida" ? "Concluída" : "Falhou"}</span>
                </li>
              ))}
            </ul>
            {tarefasComFalha.length > 0 && <p className="nota">As tarefas são isoladas: uma falha não impede as restantes. Consulte os logs técnicos antes de qualquer recuperação manual.</p>}
          </>
        )}
      </div>

      <div className="pseccao"><h2>Histórico de execuções</h2><span className="nota">Últimas 300 entradas de auditoria</span></div>
      {falha && <div className="palerta mau">Não foi possível ler o histórico. Confirme se a tabela de registo administrativo está disponível. ({falha})</div>}
      {!falha && execucoes.length === 0 && <div className="pcard"><p className="nota">Sem histórico disponível. As execuções futuras serão guardadas automaticamente.</p></div>}
      <div className="pgrid">
        {execucoes.map((r) => (
          <article className="pcard reg" key={r.id}>
            <div className="psite-topo">
              <h3>{r.detalhe?.ok ? "Execução concluída" : "Execução com falhas"}</h3>
              <span className={`conta-badge ${r.detalhe?.ok ? "bom" : "mau"}`}>{r.detalhe?.ok ? "OK" : "Falhou"}</span>
            </div>
            <p className="nota">{data(r.detalhe?.executadoEm ?? r.quando)} · {duracao(Number(r.detalhe?.duracaoMs ?? 0))}</p>
            <p className="nota">{Object.values(r.detalhe?.tarefas ?? {}).filter((v: any) => v?.estado === "concluida").length} de 6 tarefas concluídas</p>
          </article>
        ))}
      </div>
    </>
  );
}
