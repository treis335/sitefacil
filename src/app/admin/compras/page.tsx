/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { listarCompras } from "@/lib/dbAdmin";
import { urlDashboard } from "@/lib/stripe";
import { dataCurta, eur, metodoDe, TIPO_COMPRA, ESTADO_COMPRA } from "@/lib/conta";

const FILTROS: [string, string][] = [["", "Todas"], ["pago", "Pagas"], ["pendente", "Pendentes"], ["falhado", "Falhadas"], ["reembolsado", "Reembolsadas"]];

export default async function Compras({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  await exigirAdmin();
  const params = await searchParams;
  let lista: any[] = []; let falha = "";
  try { lista = await listarCompras(); } catch (e) { falha = (e as Error).message; }
  const filtro = FILTROS.some(([k]) => k && k === params.estado) ? params.estado! : "";
  const todas = lista;
  const reais = lista.filter((c) => c.estado === "pago" && c.metodo !== "teste");
  const total = reais.reduce((t, c) => t + c.valor_cent, 0);
  if (filtro) lista = lista.filter((c) => c.estado === filtro);
  return (
    <>
      <div className="pseccao"><h2>Compras</h2></div>
      <div className="pstats" style={{ marginBottom: 14 }}>
        <div className="pstat"><b>{eur(total)}</b><span>recebido ({reais.length} pagamentos reais)</span></div>
        <div className="pstat"><b>{todas.length - reais.length}</b><span>de teste ou por pagar</span></div>
      </div>
      <div className="linha" style={{ marginBottom: 12, flexWrap: "wrap" }}>{FILTROS.map(([k, n]) => (<Link key={k} href={k ? `/admin/compras?estado=${k}` : "/admin/compras"} className={`btn btn-sm${filtro === k ? "" : " btn-sec"}`}>{n}</Link>))}</div>
      {falha && <p className="erro">{falha}</p>}
      <div className="tabela-w pcard" style={{ padding: 0 }}>
        <table className="tabela">
          <thead><tr><th>N.º</th><th>Descrição</th><th>Conta</th><th>Método</th><th>Valor</th><th>Estado</th><th>Referência</th><th>Data</th></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td>{String(c.numero).padStart(5, "0")}</td>
                <td><strong>{c.descricao}</strong><br /><small>{TIPO_COMPRA[c.tipo] ?? c.tipo}{c.site ? <> · <Link href={`/admin/sites/${c.site.slug}`}>{c.site.nome}</Link></> : ""}</small></td>
                <td>{c.dono_id ? <Link href={`/admin/clientes/${c.dono_id}`}>{c.email_conta}</Link> : c.email_conta}</td><td>{metodoDe(c)}</td><td>{eur(c.valor_cent)}</td>
                <td><span className={`conta-badge ${c.estado === "pago" ? "bom" : c.estado === "pendente" ? "aviso" : "mau"}`}>{ESTADO_COMPRA[c.estado] ?? c.estado}</span></td>
                <td>{c.referencia ? <a href={urlDashboard(c.referencia)} target="_blank" rel="noreferrer"><small>{String(c.referencia).slice(0, 14)}…</small></a> : "-"}</td>
                <td>{dataCurta(c.criado_em)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
