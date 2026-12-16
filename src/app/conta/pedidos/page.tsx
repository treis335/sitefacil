/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { redirect } from "next/navigation";
import PedidoNovo from "@/components/PedidoNovo";
import { utilizador } from "@/lib/auth";
import { carregarConta, dataCurta, ESTADO_PEDIDO } from "@/lib/conta";

export default async function Pedidos() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const { sites, pedidos, erroPedidos, erroSites } = await carregarConta(u.sb, { compras: false });
  const nome = (id: string) => sites.find((s) => s.id === id);
  return (
    <>
      <div className="pseccao"><h2>Pedidos de apoio</h2></div>
      {erroSites && <p className="nota" role="alert">Não foi possível carregar os sites desta conta. Atualize a página dentro de momentos.</p>}
      <div className="pgrid pgrid2">
        <PedidoNovo sites={sites.map((s) => ({ id: s.id, nome: s.dados.nome }))} />
        <section className="pcard">
          <h3>Os meus pedidos</h3>
          {erroPedidos ? <p className="nota" role="alert">Não foi possível carregar os pedidos. Atualize a página dentro de momentos.</p> : pedidos.length === 0 ? <p className="nota">Ainda não tem pedidos de apoio. Para alterar textos, contactos, serviços, cores ou fotografias, abra a opção «Personalizar site» na página do seu site. Use esta área quando precisar de ajuda com algo que não consegue resolver no editor.</p> : (
            <ul className="conta-pedidos">
              {pedidos.map((p: any) => {
                const s = nome(p.site_id);
                return (
                  <li key={p.id}>
                    <b>{s ? <Link href={`/conta/sites/${s.id}`}>{s.dados.nome}</Link> : "Site"}</b>
                    <span>{p.texto}</span>
                    <em><i className={`conta-badge ${p.estado === "feito" ? "bom" : p.estado === "em_curso" ? "aviso" : ""}`}>{ESTADO_PEDIDO[p.estado] ?? p.estado}</i> {dataCurta(p.criado_em)}</em>
                    {p.resposta && <span className="presposta">Resposta: {p.resposta}</span>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
