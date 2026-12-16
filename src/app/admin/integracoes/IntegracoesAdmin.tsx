"use client";

import { useState } from "react";
import { criarIntegracao, revogarIntegracao, atualizarScopesIntegracao, type ResultadoCriacaoIntegracao, type ResultadoPermissoesIntegracao } from "./acoes";

type Integracao = {
  id: string;
  nome: string;
  key_prefixo: string;
  scopes: string[];
  parceiro_ref: string;
  limite_hora: number;
  ativo: boolean;
  ultimo_uso_em: string | null;
  criado_em: string;
};
type Estatistica = { pedidos24h: number; erros24h: number; pedidos7d: number; erros7d: number };

const data = (valor: string | null) => valor ? new Date(valor).toLocaleString("pt-PT", { dateStyle: "medium", timeStyle: "short" }) : "Nunca utilizada";

export default function IntegracoesAdmin({
  integracoes,
  estatisticas = {},
  logsIndisponiveis = false,
  logsLimitados = false,
}: {
  integracoes: Integracao[];
  estatisticas?: Record<string, Estatistica>;
  logsIndisponiveis?: boolean;
  logsLimitados?: boolean;
}) {
  const [resultado, setResultado] = useState<ResultadoCriacaoIntegracao | null>(null);
  const [aCriar, setACriar] = useState(false);
  const [resultadosScopes, setResultadosScopes] = useState<Record<string, ResultadoPermissoesIntegracao>>({});
  const total24h = Object.values(estatisticas).reduce((total, item) => total + item.pedidos24h, 0);
  const erros24h = Object.values(estatisticas).reduce((total, item) => total + item.erros24h, 0);

  async function submeter(fd: FormData) {
    setACriar(true);
    setResultado(null);
    try {
      const r = await criarIntegracao(fd);
      setResultado(r);
    } catch {
      setResultado({ ok: false, erro: "Não foi possível concluir o pedido. Tente novamente." });
    } finally {
      setACriar(false);
    }
  }

  async function guardarScopes(fd: FormData) {
    const id = String(fd.get("id") ?? "");
    try {
      const resultado = await atualizarScopesIntegracao(fd);
      setResultadosScopes((atuais) => ({ ...atuais, [id]: resultado }));
    } catch {
      setResultadosScopes((atuais) => ({ ...atuais, [id]: { ok: false, erro: "Não foi possível atualizar as permissões." } }));
    }
  }

  return (
    <>
      <section className="pcard">
        <h3>Atividade da API</h3>
        <p className="nota">Pedidos registados nas últimas 24 horas. Os detalhes por integração incluem também os últimos 7 dias.</p>
        <div className="pgrid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))", gap: 12 }}>
          <div className="pstat"><b>{total24h}</b><span>Pedidos · 24 h</span></div>
          <div className="pstat"><b>{erros24h}</b><span>Respostas de erro · 24 h</span></div>
        </div>
        {logsIndisponiveis && <p className="nota" role="status">As métricas estão temporariamente indisponíveis. A gestão das chaves continua funcional.</p>}
        {!logsIndisponiveis && logsLimitados && <p className="nota" role="status">Foram carregados os 5.000 registos mais recentes; os totais podem não incluir toda a atividade dos últimos 7 dias.</p>}
      </section>
      <section className="pcard">
        <h3>Nova integração</h3>
        <p className="nota">Crie uma chave individual para um bot ou serviço externo. A chave completa só aparece uma vez.</p>
        <form action={submeter} className="form">
          <label>Nome da integração<input name="nome" required minLength={2} maxLength={80} placeholder="Ex.: Bot de prospeção" /></label>
          <label>Parceiro associado (opcional)<input name="parceiroRef" maxLength={30} placeholder="Código de parceiro" /></label>
          <label>Pedidos máximos por hora<input name="limite" type="number" min={1} max={500} defaultValue={30} required /></label>
          <fieldset className="form" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend>Permissões da chave</legend>
            <label className="check-linha"><input name="propostasCreate" type="checkbox" defaultChecked /> Criar demonstrações</label>
            <label className="check-linha"><input name="propostasRead" type="checkbox" /> Consultar estado das demonstrações</label>
            <label className="check-linha"><input name="prospeccaoCreate" type="checkbox" /> Registar oportunidades</label>
            <label className="check-linha"><input name="prospeccaoRead" type="checkbox" /> Consultar estado das oportunidades</label>
          </fieldset>
          <button className="btn" disabled={aCriar}>{aCriar ? "A criar…" : "Criar chave de API"}</button>
        </form>
        {resultado && !resultado.ok && <p className="erro" role="alert">{resultado.erro}</p>}
        {resultado?.ok && (
          <div className="admin-ok">
            <b>Chave criada. Copie-a agora; não voltará a ser apresentada.</b>
            <p><code style={{ overflowWrap: "anywhere" }}>{resultado.chave}</code></p>
            <button type="button" className="btn btn-sec btn-sm" onClick={() => navigator.clipboard?.writeText(resultado.chave)}>Copiar chave</button>
          </div>
        )}
      </section>
      <div className="pseccao"><h2>Integrações existentes</h2><span>{integracoes.length} registos</span></div>
      {integracoes.length === 0 ? <div className="pcard"><p className="nota">Ainda não existem integrações.</p></div> : (
        <div className="pcard"><ul className="conta-pedidos">{integracoes.map((i) => {
          const stats = estatisticas[i.id] ?? { pedidos24h: 0, erros24h: 0, pedidos7d: 0, erros7d: 0 };
          const resultadoScope = resultadosScopes[i.id];
          return (
            <li key={i.id}>
              <span>
                <b>{i.nome}</b><br />
                <small><code>{i.key_prefixo}…</code> · {i.ativo ? "Ativa" : "Revogada"}</small><br />
                <small>Permissões: {i.scopes.join(", ")} · Limite: {i.limite_hora}/h</small><br />
                <small>Parceiro: {i.parceiro_ref || "Nenhum"} · Último uso: {data(i.ultimo_uso_em)}</small><br />
                <small>Atividade: {stats.pedidos24h} pedidos / 24 h ({stats.erros24h} erros) · {stats.pedidos7d} pedidos / 7 dias ({stats.erros7d} erros)</small>
              </span>
              <em>Criada {data(i.criado_em)}
                {i.ativo && <form action={revogarIntegracao} style={{ marginTop: 8 }}><input type="hidden" name="id" value={i.id} /><button className="btn btn-sec btn-sm">Revogar chave</button></form>}
              </em>
              {i.ativo && <details style={{ marginTop: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 600 }}>Gerir permissões</summary>
                <form action={guardarScopes} className="form" style={{ marginTop: 10 }}>
                  <input type="hidden" name="id" value={i.id} />
                  <label className="check-linha"><input name="propostasCreate" type="checkbox" defaultChecked={i.scopes.includes("propostas:create")} /> Criar demonstrações</label>
                  <label className="check-linha"><input name="propostasRead" type="checkbox" defaultChecked={i.scopes.includes("propostas:read")} /> Consultar demonstrações</label>
                  <label className="check-linha"><input name="prospeccaoCreate" type="checkbox" defaultChecked={i.scopes.includes("prospeccao:create")} /> Registar oportunidades</label>
                  <label className="check-linha"><input name="prospeccaoRead" type="checkbox" defaultChecked={i.scopes.includes("prospeccao:read")} /> Consultar oportunidades</label>
                  <button className="btn btn-sec btn-sm">Guardar permissões</button>
                  {resultadoScope && (resultadoScope.ok
                    ? <small role="status">Permissões atualizadas.</small>
                    : <small role="alert" className="erro">{resultadoScope.erro}</small>)}
                </form>
              </details>}
            </li>
          );
        })}</ul></div>
      )}
    </>
  );
}
