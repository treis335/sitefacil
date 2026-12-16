/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { redirect } from "next/navigation";
import SiteCard from "@/components/SiteCard";
import Ico from "@/components/Icones";
import { primeiroNome } from "@/lib/avatar";
import { utilizador } from "@/lib/auth";
import { carregarConta, estadoSite, dataLonga, dataCurta, eur, ESTADO_PEDIDO } from "@/lib/conta";

export default async function Resumo() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  let dados = await carregarConta(u.sb);
  if (dados.sites.length === 0 && !dados.erroSites) { await u.sb.rpc("reivindicar_sites"); dados = await carregarConta(u.sb); } // contas já abertas antes de a ligação ser feita ao entrar
  const { sites, compras, pedidos, erroSites, erroCompras, erroPedidos } = dados;
  const estados = sites.map((s) => ({ s, e: estadoSite(s.renovaEm, s.estado) }));
  const online = estados.filter((x) => !x.e.suspenso && !x.e.expirado && !x.e.pendente).length;
  const proxima = estados.filter((x) => !x.e.suspenso && !x.e.pendente).sort((a, b) => +new Date(a.s.renovaEm) - +new Date(b.s.renovaEm))[0];
  const abertos = pedidos.filter((p: any) => p.estado !== "feito").length;
  const atencao = estados.filter((x) => x.e.atencao);
  const nomeSite = (id: string) => sites.find((s) => s.id === id)?.dados.nome ?? "Site";
  const atividade = [
    ...compras.map((c: any) => ({ ic: "recibo", quando: c.criado_em, titulo: c.descricao, detalhe: `${eur(c.valor_cent)}${c.metodo === "teste" ? " · pagamento de teste" : ""}` })),
    ...pedidos.map((p: any) => ({ ic: "chat", quando: p.criado_em, titulo: `Pedido de apoio: ${nomeSite(p.site_id)}`, detalhe: ESTADO_PEDIDO[p.estado] ?? p.estado })),
  ].sort((a, b) => +new Date(b.quando) - +new Date(a.quando)).slice(0, 6);

  if (erroSites) return <div className="pcard"><p>A área de cliente está a ser preparada. Volte a tentar daqui a pouco.</p></div>;

  const primeiro = primeiroNome(u.nome, u.email);
  const mensagem = sites.length === 0 ? "Escolha um modelo e tenha o seu negócio online em poucos minutos."
    : atencao.length > 0 ? `${atencao.length === 1 ? "Há 1 site que precisa" : `Há ${atencao.length} sites que precisam`} da sua atenção.`
    : online === 1 ? "O seu site está online e a funcionar." : `Os seus ${online} sites estão online e a funcionar.`;
  const boas = (
    <section className="pboas">
      <span className="pboas-brilho" aria-hidden />
      <div><p className="pboas-eyebrow">A minha conta</p><h1>Olá, {primeiro}</h1><p>{mensagem}</p></div>
      <div className="linha">
        {sites.length > 0 && <Link href="/conta/pedidos" className="btn"><Ico n="lapis" size={18} />Pedir apoio</Link>}
        <Link href="/modelos" className={sites.length > 0 ? "btn btn-vidro" : "btn"}><Ico n="mais" size={18} />{sites.length > 0 ? "Criar outro site" : "Ver modelos"}</Link>
      </div>
    </section>
  );

  if (sites.length === 0) {
    return (
      <>
      {boas}
      <div className="pcard pvazio">
        <span className="pvazio-ic"><Ico n="globo" size={30} /></span>
        <h2>Ainda não tem sites nesta conta</h2>
        <p className="nota">Se acabou de comprar, confirme que entrou com o mesmo email da compra. Se ainda não tem site, escolha um modelo e tem o seu negócio online em poucos minutos.</p>
        <Link href="/modelos" className="btn">Ver modelos</Link>
      </div>
      </>
    );
  }

  return (
    <>
      {boas}
      {(erroCompras || erroPedidos) && <p className="palerta aviso" role="alert">Alguma informação da conta não ficou disponível. Os valores abaixo podem estar incompletos; atualize a página dentro de momentos.</p>}
      {atencao.map(({ s, e }) => (
        <div key={s.id} className={`palerta ${e.tom}`}>
          <div><b>{s.dados.nome}</b>{" "}{e.pendente ? "está à espera de pagamento. Só fica online depois de pago." : e.suspenso ? "está suspenso." : e.expirado ? `expirou a ${dataLonga(s.renovaEm)}.` : `renova a ${dataLonga(s.renovaEm)}, daqui a ${e.dias} ${e.dias === 1 ? "dia" : "dias"}.`}</div>
          <Link href={`/conta/sites/${s.id}`} className="btn btn-sm btn-sec">Ver</Link>
        </div>
      ))}
      <div className="pstats">
        <div className="pstat"><span className="pstat-ic"><Ico n="globo" size={20} /></span><b>{online}</b><span>{online === 1 ? "site online" : "sites online"}</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="relogio" size={20} /></span><b>{proxima ? dataCurta(proxima.s.renovaEm) : "-"}</b><span>próxima renovação</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="chat" size={20} /></span><b>{erroPedidos ? "—" : abertos}</b><span>{erroPedidos ? "pedidos indisponíveis" : abertos === 1 ? "pedido em curso" : "pedidos em curso"}</span></div>
        <div className="pstat"><span className="pstat-ic"><Ico n="recibo" size={20} /></span><b>{erroCompras ? "—" : compras.length}</b><span>{erroCompras ? "compras indisponíveis" : compras.length === 1 ? "compra" : "compras"}</span></div>
      </div>
      <div className="pseccao"><h2>Os meus sites</h2><Link href="/conta/sites">Ver todos</Link></div>
      <div className="pgrid">{sites.slice(0, 3).map((s) => (<SiteCard key={s.id} s={s} />))}</div>
      {!erroCompras && !erroPedidos && atividade.length > 0 && (
        <>
          <div className="pseccao"><h2>Atividade recente</h2><Link href="/conta/compras">Histórico de compras</Link></div>
          <ul className="ptimeline">{atividade.map((a, i) => (<li key={i}><span className="ponto"><Ico n={a.ic} size={16} /></span><div><b>{a.titulo}</b><em>{a.detalhe} · {dataCurta(a.quando)}</em></div></li>))}</ul>
        </>
      )}
    </>
  );
}
