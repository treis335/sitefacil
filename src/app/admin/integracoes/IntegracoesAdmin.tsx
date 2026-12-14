"use client";

import { useState } from "react";
import { criarIntegracao, revogarIntegracao, type ResultadoCriacaoIntegracao } from "./acoes";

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

const data = (valor: string | null) => valor ? new Date(valor).toLocaleString("pt-PT", { dateStyle: "medium", timeStyle: "short" }) : "Nunca utilizada";

export default function IntegracoesAdmin({ integracoes }: { integracoes: Integracao[] }) {
  const [resultado, setResultado] = useState<ResultadoCriacaoIntegracao | null>(null);
  const [aCriar, setACriar] = useState(false);

  async function submeter(fd: FormData) {
    setACriar(true);
    setResultado(null);
    const r = await criarIntegracao(fd);
    setResultado(r);
    setACriar(false);
  }

  return (
    <>
      <section className="pcard">
        <h3>Nova integração</h3>
        <p className="nota">Crie uma chave individual para um bot ou serviço externo. A chave completa só aparece uma vez.</p>
        <form action={submeter} className="form">
          <label>Nome da integração<input name="nome" required minLength={2} maxLength={80} placeholder="Ex.: Bot de prospeção" /></label>
          <label>Parceiro associado (opcional)<input name="parceiroRef" maxLength={30} placeholder="Código de parceiro" /></label>
          <label>Pedidos máximos por hora<input name="limite" type="number" min={1} max={500} defaultValue={30} required /></label>
          <label className="check-linha"><input name="prospeccao" type="checkbox" /> Identificar propostas como prospeção</label>
          <button className="btn" disabled={aCriar}>{aCriar ? "A criar…" : "Criar chave de API"}</button>
        </form>
        {resultado && !resultado.ok && <p className="erro">{resultado.erro}</p>}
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
        <div className="pcard"><ul className="conta-pedidos">{integracoes.map((i) => (
          <li key={i.id}>
            <span><b>{i.nome}</b><br /><small><code>{i.key_prefixo}…</code> · {i.ativo ? "Ativa" : "Revogada"}</small><br /><small>Permissões: {i.scopes.join(", ")} · Limite: {i.limite_hora}/h</small><br /><small>Parceiro: {i.parceiro_ref || "Nenhum"} · Último uso: {data(i.ultimo_uso_em)}</small></span>
            <em>Criada {data(i.criado_em)}
              {i.ativo && <form action={revogarIntegracao} style={{ marginTop: 8 }}><input type="hidden" name="id" value={i.id} /><button className="btn btn-sec btn-sm">Revogar chave</button></form>}
            </em>
          </li>
        ))}</ul></div>
      )}
    </>
  );
}
