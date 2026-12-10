/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { redirect } from "next/navigation";
import PedidoNovo from "@/components/PedidoNovo";
import { utilizador } from "@/lib/auth";
import { carregarConta, dataCurta, ESTADO_PEDIDO } from "@/lib/conta";

export default async function Pedidos() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const { sites, pedidos } = await carregarConta(u.sb, { compras: false });
  const nome = (id: string) => sites.find((s) => s.id === id);
  return (
    <>
      <div className="pseccao"><h2>Pedidos de alteração</h2></div>
      <div className="pgrid pgrid2">
        <PedidoNovo sites={sites.map((s) => ({ id: s.id, nome: s.dados.nome }))} />
        <section className="pcard">
          <h3>Os meus pedidos</h3>
          {pedidos.length === 0 ? <p className="nota">Ainda não fez nenhum pedido. Quando quiser mudar um texto, o horário ou os serviços, peça aqui.</p> : (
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
