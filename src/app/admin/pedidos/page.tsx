/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { contarPedidos, listarPedidos } from "@/lib/dbAdmin";
import { dataCurta, ESTADO_PEDIDO } from "@/lib/conta";
import { responderPedido } from "../acoes";

const ABAS = [["novo", "Novos"], ["em_curso", "Em curso"], ["feito", "Feitos"], ["todos", "Todos"]] as const;

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ estado?: string; ok?: string; erro?: string }> }) {
  await exigirAdmin();
  const params = await searchParams;
  const estado = ABAS.some(([k]) => k === params.estado) ? params.estado! : "novo";
  let lista: any[] = []; let c: Record<string, number> = {}; let falha = "";
  try { [lista, c] = await Promise.all([listarPedidos(estado), contarPedidos()]); } catch (e) { falha = (e as Error).message; }
  const volta = `/admin/pedidos?estado=${estado}`;
  return (
    <>
      <div className="pseccao"><h2>Pedidos de alteração</h2></div>
      <div className="chips-filtro" role="tablist" aria-label="Estado dos pedidos">
        {ABAS.map(([k, n]) => (<Link key={k} href={`/admin/pedidos?estado=${k}`} className={estado === k ? "on" : ""}>{n}{k !== "todos" && c[k] ? ` (${c[k]})` : ""}</Link>))}
      </div>
      {params.ok && <p className="admin-ok">Guardado. O cliente já vê a resposta na conta dele.</p>}
      {(params.erro || falha) && <p className="erro">{params.erro ?? falha}</p>}
      {!falha && lista.length === 0 && <div className="pcard"><p className="nota">Nenhum pedido nesta lista.</p></div>}
      <div className="pgrid">
        {lista.map((p) => (
          <article key={p.id} className="pcard">
            <div className="psite-topo">
              <div><h3>{p.site ? <Link href={`/admin/sites/${p.site.slug}`}>{p.site.nome}</Link> : "Site apagado"}</h3><p className="nota">{p.donoId ? <Link href={`/admin/clientes/${p.donoId}`}>{p.email}</Link> : (p.email || "sem dono associado")} · {dataCurta(p.criado_em)}</p></div>
              <span className={`conta-badge ${p.estado === "feito" ? "bom" : p.estado === "em_curso" ? "aviso" : ""}`}>{ESTADO_PEDIDO[p.estado] ?? p.estado}</span>
            </div>
            <blockquote className="pcitar">{p.texto}</blockquote>
            <form action={responderPedido} className="form">
              <input type="hidden" name="id" value={p.id} /><input type="hidden" name="volta" value={volta} />
              <label>Resposta ao cliente <small>(aparece na conta dele)</small><textarea name="resposta" rows={3} maxLength={1000} defaultValue={p.resposta ?? ""} placeholder="Ex.: Feito, o horário já está atualizado." /></label>
              <div className="duplo">
                <label>Estado<select name="estado" defaultValue={p.estado === "novo" ? "em_curso" : p.estado}><option value="novo">Recebido</option><option value="em_curso">Em curso</option><option value="feito">Feito</option></select></label>
                <div className="linha" style={{ alignItems: "end" }}>
                  <button className="btn btn-sm">Guardar</button>
                  {p.site && <Link className="btn btn-sec btn-sm" href={`/admin/sites/${p.site.slug}`}>Editar o site</Link>}
                </div>
              </div>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
