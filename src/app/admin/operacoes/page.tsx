import { exigirAdmin } from "@/lib/admin";
import { verificarOperacoesAdmin } from "@/lib/operacoesAdmin";

const quando = (data: string) => new Date(data).toLocaleString("pt-PT", {
  day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
});

const iconeEstado = (estado: string) => estado === "ok" ? "✓" : estado === "aviso" ? "!" : "×";

export const dynamic = "force-dynamic";

export default async function OperacoesAdmin() {
  await exigirAdmin();
  const { verificadoEm, verificacoes } = await verificarOperacoesAdmin();
  const erros = verificacoes.filter((v) => v.estado === "erro").length;
  const avisos = verificacoes.filter((v) => v.estado === "aviso").length;

  return (
    <>
      <section className="pboas">
        <div>
          <p className="pboas-eyebrow">Administração · Plataforma</p>
          <h1>Centro de operações</h1>
          <p>Estado dos serviços essenciais e configuração das tarefas automáticas.</p>
        </div>
        <span className="adm-tag">Atualizado {quando(verificadoEm)}</span>
      </section>

      <div className="pstats">
        <div className="pstat"><span className="pstat-ic">✓</span><b>{verificacoes.length - erros - avisos}</b><span>serviços sem alertas</span></div>
        <div className="pstat"><span className="pstat-ic">!</span><b>{avisos}</b><span>avisos</span></div>
        <div className="pstat"><span className="pstat-ic">×</span><b>{erros}</b><span>problemas</span></div>
      </div>

      {erros > 0 && <div className="palerta mau" role="alert">Existem serviços com problemas de configuração ou ligação. Verifique os itens assinalados abaixo.</div>}
      {avisos > 0 && <div className="palerta" role="status">Algumas funcionalidades estão desativadas ou ainda não foram verificadas ponta a ponta.</div>}

      <div className="pseccao"><h2>Serviços essenciais</h2></div>
      <div className="pgrid">
        {verificacoes.map((item) => (
          <article className="pcard reg" key={item.id}>
            <div className="psite-topo">
              <h3>{item.nome}</h3>
              <span className={`conta-badge ${item.estado === "ok" ? "bom" : item.estado === "aviso" ? "medio" : "mau"}`}>
                {iconeEstado(item.estado)} {item.estadoTexto}
              </span>
            </div>
            <p className="nota">{item.detalhe}</p>
          </article>
        ))}
      </div>

      <div className="pseccao"><h2>Limites desta verificação</h2></div>
      <div className="pcard">
        <ul className="lista-check">
          <li>Não são apresentados segredos, tokens, chaves ou valores de variáveis.</li>
          <li>A ligação Supabase é testada com uma consulta de leitura, sem alterar dados.</li>
          <li>A configuração Stripe é identificada como modo de testes; não são iniciados pagamentos.</li>
          <li>A presença de CRON_SECRET não prova que a última execução diária terminou com sucesso.</li>
          <li>O envio de email é verificado apenas pela presença da chave, sem enviar mensagens.</li>
        </ul>
      </div>
    </>
  );
}
