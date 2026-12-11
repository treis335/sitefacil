/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import Ico from "@/components/Icones";
import { exigirAdmin } from "@/lib/admin";
import { resumoAdmin } from "@/lib/dbAdmin";
import { dataCurta, eur, estadoSite, METODO } from "@/lib/conta";

export default async function Resumo() {
  await exigirAdmin();
  let r: Awaited<ReturnType<typeof resumoAdmin>> | null = null;
  let falha = "";
  try { r = await resumoAdmin(); } catch (e) { falha = (e as Error).message; }
  if (!r) return <div className="pcard"><h2>Resumo</h2><p className="erro">{falha}</p></div>;
  return (
    <>
      <section className="pboas">
        <span className="pboas-brilho" aria-hidden />
        <div><p className="pboas-eyebrow">Administração</p><h1>Resumo</h1><p>{r.pedidosNovos > 0 ? `${r.pedidosNovos} ${r.pedidosNovos === 1 ? "pedido de alteração à espera" : "pedidos de alteração à espera"} de resposta.` : "Sem pedidos novos. Está tudo em dia."}</p></div>
        <div className="linha">
          <Link href="/admin/pedidos" className="btn"><Ico n="chat" size={18} />Ver pedidos</Link>
          <Link href="/admin/sites" className="btn btn-vidro"><Ico n="globo" size={18} />Ver sites</Link>
        </div>
      </section>
      {r.avisos.length > 0 && <div className="palerta mau"><div>Falta correr alguma migração no Supabase ou a chave não tem permissão: {r.avisos[0]}</div></div>}
      <div className="pstats">
        <div className="pstat"><span className="pstat-ic"><Ico n="globo" size={20} /></span><b>{r.publicados}<small> / {r.sites}</small></b><span>sites online</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="chat" size={20} /></span><b>{r.pedidosNovos}</b><span>pedidos novos</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="recibo" size={20} /></span><b>{eur(r.receitaCent)}</b><span>{r.vendasReais} {r.vendasReais === 1 ? "pagamento real" : "pagamentos reais"}</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="relogio" size={20} /></span><b>{r.aExpirar.length}</b><span>renovam em 30 dias</span></div>
      </div>
      <div className="pseccao"><h2>A renovar em breve</h2><Link href="/admin/sites">Ver sites</Link></div>
      {r.aExpirar.length === 0 ? <div className="pcard"><p className="nota">Nenhum site a expirar nos próximos 30 dias.</p></div> : (
        <div className="pcard"><ul className="conta-pedidos">{r.aExpirar.map((x: any) => { const e = estadoSite(x.renova_em, x.site.estado); return (
          <li key={x.site_id}><b><Link href={`/admin/sites/${x.site.slug}`}>{x.site.nome}</Link></b><em><i className={`conta-badge ${e.tom}`}>{e.rotulo}</i> {dataCurta(x.renova_em)}</em></li>
        ); })}</ul></div>
      )}
      <div className="pseccao"><h2>Últimas compras</h2><Link href="/admin/compras">Ver todas</Link></div>
      <div className="pcard">{r.ultimasCompras.length === 0 ? <p className="nota">Ainda não há compras.</p> : (
        <ul className="conta-pedidos">{r.ultimasCompras.map((c: any) => (<li key={c.numero}><b>{c.descricao}</b><span>{c.email_conta}</span><em>{eur(c.valor_cent)} · {METODO[c.metodo] ?? c.metodo} · {dataCurta(c.criado_em)}</em></li>))}</ul>
      )}</div>
    </>
  );
}
