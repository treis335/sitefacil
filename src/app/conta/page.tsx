/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { redirect } from "next/navigation";
import SiteCard from "@/components/SiteCard";
import { utilizador } from "@/lib/auth";
import { carregarConta, estadoSite, dataLonga, dataCurta, eur, ESTADO_PEDIDO } from "@/lib/conta";

export default async function Resumo() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const { sites, compras, pedidos, erroSites } = await carregarConta(u.sb);
  const estados = sites.map((s) => ({ s, e: estadoSite(s.renovaEm, s.estado) }));
  const online = estados.filter((x) => !x.e.suspenso && !x.e.expirado).length;
  const proxima = estados.filter((x) => !x.e.suspenso).sort((a, b) => +new Date(a.s.renovaEm) - +new Date(b.s.renovaEm))[0];
  const abertos = pedidos.filter((p: any) => p.estado !== "feito").length;
  const atencao = estados.filter((x) => x.e.atencao);
  const nomeSite = (id: string) => sites.find((s) => s.id === id)?.dados.nome ?? "Site";
  const atividade = [
    ...compras.map((c: any) => ({ quando: c.criado_em, titulo: c.descricao, detalhe: `${eur(c.valor_cent)}${c.metodo === "teste" ? " · pagamento de teste" : ""}` })),
    ...pedidos.map((p: any) => ({ quando: p.criado_em, titulo: `Pedido de alteração: ${nomeSite(p.site_id)}`, detalhe: ESTADO_PEDIDO[p.estado] ?? p.estado })),
  ].sort((a, b) => +new Date(b.quando) - +new Date(a.quando)).slice(0, 6);

  if (erroSites) return <div className="pcard"><p>A área de cliente está a ser preparada. Volte a tentar daqui a pouco.</p></div>;

  if (sites.length === 0) {
    return (
      <div className="pcard pvazio">
        <h2>Ainda não tem sites nesta conta</h2>
        <p className="nota">Se acabou de comprar, confirme que entrou com o mesmo email da compra. Se ainda não tem site, escolha um modelo e tem o seu negócio online em poucos minutos.</p>
        <Link href="/modelos" className="btn">Ver modelos</Link>
      </div>
    );
  }

  return (
    <>
      {atencao.map(({ s, e }) => (
        <div key={s.id} className={`palerta ${e.tom}`}>
          <div><b>{s.dados.nome}</b>{" "}{e.suspenso ? "está suspenso." : e.expirado ? `expirou a ${dataLonga(s.renovaEm)}.` : `renova a ${dataLonga(s.renovaEm)}, daqui a ${e.dias} ${e.dias === 1 ? "dia" : "dias"}.`}</div>
          <Link href={`/conta/sites/${s.id}`} className="btn btn-sm btn-sec">Ver</Link>
        </div>
      ))}
      <div className="pstats">
        <div className="pstat"><b>{online}</b><span>{online === 1 ? "site online" : "sites online"}</span></div>
        <div className="pstat"><b>{proxima ? dataCurta(proxima.s.renovaEm) : "-"}</b><span>próxima renovação</span></div>
        <div className="pstat"><b>{abertos}</b><span>{abertos === 1 ? "pedido em curso" : "pedidos em curso"}</span></div>
        <div className="pstat"><b>{compras.length}</b><span>{compras.length === 1 ? "compra" : "compras"}</span></div>
      </div>
      <div className="pseccao"><h2>Os meus sites</h2><Link href="/conta/sites">Ver todos</Link></div>
      <div className="pgrid">{sites.slice(0, 3).map((s) => (<SiteCard key={s.id} s={s} />))}</div>
      {atividade.length > 0 && (
        <>
          <div className="pseccao"><h2>Atividade recente</h2><Link href="/conta/compras">Histórico de compras</Link></div>
          <ul className="ptimeline">{atividade.map((a, i) => (<li key={i}><span className="ponto" /><div><b>{a.titulo}</b><em>{a.detalhe} · {dataCurta(a.quando)}</em></div></li>))}</ul>
        </>
      )}
    </>
  );
}
