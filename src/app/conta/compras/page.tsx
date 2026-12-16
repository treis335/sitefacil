/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { redirect } from "next/navigation";
import { utilizador } from "@/lib/auth";
import { carregarConta, dataCurta, eur, metodoDe, TIPO_COMPRA, ESTADO_COMPRA } from "@/lib/conta";

export default async function Compras() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const { sites, compras, erroCompras, erroSites } = await carregarConta(u.sb, { pedidos: false });
  const temTeste = compras.some((c: any) => c.metodo === "teste");
  return (
    <>
      <div className="pseccao"><h2>Histórico de compras</h2></div>
      {erroSites && <p className="nota" role="alert">Não foi possível carregar os sites associados às compras. Atualize a página dentro de momentos.</p>}
      {erroCompras ? (
        <div className="pcard" role="alert"><p>Não foi possível carregar o histórico de compras. Nenhuma compra foi removida; atualize a página dentro de momentos.</p></div>
      ) : compras.length === 0 ? (
        <div className="pcard"><p>Ainda não há compras nesta conta.</p><Link href="/modelos" className="btn btn-sm">Ver modelos</Link></div>
      ) : (
        <div className="pcard ptab">
          <div className="ptab-cab"><span>Data</span><span>Descrição</span><span>Método</span><span>Valor</span><span>Estado</span></div>
          {compras.map((c: any) => {
            const site = sites.find((s) => s.id === c.site_id);
            return (
              <div key={c.id} className="ptab-linha">
                <span className="ptab-data">{dataCurta(c.criado_em)}<small>N.º {String(c.numero).padStart(5, "0")}</small></span>
                <span><b>{c.descricao}</b><small>{TIPO_COMPRA[c.tipo] ?? c.tipo}{site ? <> · <Link href={`/conta/sites/${site.id}`}>{site.dados.nome}</Link></> : ""}</small></span>
                <span>{metodoDe(c)}</span>
                <span className="ptab-valor">{eur(c.valor_cent)}</span>
                <span><i className={`conta-badge ${c.estado === "pago" ? "bom" : c.estado === "pendente" ? "aviso" : "mau"}`}>{ESTADO_COMPRA[c.estado] ?? c.estado}</i></span>
              </div>
            );
          })}
        </div>
      )}
      {temTeste && <p className="nota">Os pagamentos de teste são de ensaio e não foram cobrados.</p>}
      <p className="nota">As faturas certificadas ficam disponíveis aqui quando a faturação estiver ativa.</p>
    </>
  );
}
