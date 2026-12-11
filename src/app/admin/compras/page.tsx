/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { exigirAdmin } from "@/lib/admin";
import { listarCompras } from "@/lib/dbAdmin";
import { dataCurta, eur, METODO, TIPO_COMPRA, ESTADO_COMPRA } from "@/lib/conta";

export default async function Compras() {
  await exigirAdmin();
  let lista: any[] = []; let falha = "";
  try { lista = await listarCompras(); } catch (e) { falha = (e as Error).message; }
  const reais = lista.filter((c) => c.estado === "pago" && c.metodo !== "teste");
  const total = reais.reduce((t, c) => t + c.valor_cent, 0);
  return (
    <>
      <div className="pseccao"><h2>Compras</h2></div>
      <div className="pstats" style={{ marginBottom: 14 }}>
        <div className="pstat"><b>{eur(total)}</b><span>recebido ({reais.length} pagamentos reais)</span></div>
        <div className="pstat"><b>{lista.length - reais.length}</b><span>de teste ou por pagar</span></div>
      </div>
      {falha && <p className="erro">{falha}</p>}
      <div className="tabela-w pcard" style={{ padding: 0 }}>
        <table className="tabela">
          <thead><tr><th>N.º</th><th>Descrição</th><th>Conta</th><th>Método</th><th>Valor</th><th>Estado</th><th>Data</th></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td>{String(c.numero).padStart(5, "0")}</td>
                <td><strong>{c.descricao}</strong><br /><small>{TIPO_COMPRA[c.tipo] ?? c.tipo}{c.site ? <> · <Link href={`/admin/sites/${c.site.slug}`}>{c.site.nome}</Link></> : ""}</small></td>
                <td>{c.dono_id ? <Link href={`/admin/clientes/${c.dono_id}`}>{c.email_conta}</Link> : c.email_conta}</td><td>{METODO[c.metodo] ?? c.metodo}</td><td>{eur(c.valor_cent)}</td>
                <td><span className={`conta-badge ${c.estado === "pago" ? "bom" : c.estado === "pendente" ? "aviso" : "mau"}`}>{ESTADO_COMPRA[c.estado] ?? c.estado}</span></td>
                <td>{dataCurta(c.criado_em)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
