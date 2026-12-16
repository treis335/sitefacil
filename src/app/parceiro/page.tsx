import Link from "next/link";
import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import PageHero from "@/components/PageHero";
import SairBotao from "@/components/SairBotao";
import { utilizador } from "@/lib/auth";
import { db, sbAdmin } from "@/lib/db";
import { MARCA, SITE_URL } from "@/lib/config";
import { NEGOCIOS } from "@/lib/negocios";
import CriarPropostaForm from "@/components/CriarPropostaForm";

export const metadata = { title: `Área de parceiro | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const data = (d: string) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" });
const estado = (p: { estado: string; expira_em: string }) => {
  if (p.estado === "ativa" && new Date(p.expira_em).getTime() <= Date.now()) return "Expirada";
  return ({ ativa: "Disponível", a_converter: "A ser reclamada", reclamada: "Convertida", expirada: "Expirada", cancelada: "Cancelada" } as Record<string, string>)[p.estado] ?? p.estado;
};

export default async function Parceiro() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  if (u.papel !== "parceiro" && u.papel !== "admin") redirect("/conta");
  let vendas: { nome: string; cidade: string; criadoEm: string }[] = [];
  let indisponivel = false;
  let propostas: { id: string; dados_site: { nome?: string; cidade?: string; tipo?: string }; estado: string; expira_em: string; created_at: string }[] = [];
  let propostasIndisponiveis = false;
  if (u.codigoRef) { try { vendas = await db.vendasPorRef(u.codigoRef); } catch { indisponivel = true; } }
  try {
    const porCriador = sbAdmin().from("propostas_sites").select("id,dados_site,estado,expira_em,created_at").eq("criado_por", u.id).order("created_at", { ascending: false }).limit(100);
    const porParceiro = u.codigoRef
      ? sbAdmin().from("propostas_sites").select("id,dados_site,estado,expira_em,created_at").eq("parceiro_ref", u.codigoRef).order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null });
    const [criadas, atribuídas] = await Promise.all([porCriador, porParceiro]);
    if (criadas.error || atribuídas.error) throw new Error("Não foi possível consultar as demonstrações.");
    const unicas = new Map<string, (typeof propostas)[number]>();
    for (const p of [...(criadas.data ?? []), ...(atribuídas.data ?? [])]) unicas.set(p.id, p as (typeof propostas)[number]);
    propostas = [...unicas.values()].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 100);
  } catch { propostasIndisponiveis = true; }
  const link = u.codigoRef ? `${SITE_URL}/?ref=${u.codigoRef}` : "";
  const agora = Date.now();
  const demosAtivas = propostas.filter((p) => p.estado === "ativa" && new Date(p.expira_em).getTime() > agora).length;
  const demosExpiradas = propostas.filter((p) => p.estado === "expirada" || (p.estado === "ativa" && new Date(p.expira_em).getTime() <= agora)).length;
  const demosReclamadas = propostas.filter((p) => p.estado === "reclamada").length;

  return (
    <>
      <Topo escuro />
      <main>
        <PageHero titulo="Área de parceiro" sub={u.email}>
          <div className="linha"><Link href="/conta" className="btn btn-sm btn-sec">A minha conta</Link><SairBotao /></div>
        </PageHero>
        <section className="sec">
          <div className="wrap estreito">
            <h2>O seu link</h2>
            {link ? <p className="conta-link">{link}</p> : <p className="nota">O seu código de parceiro ainda não foi criado. Falamos consigo em breve.</p>}
            <div className="pstats" aria-label="Resumo da atividade do parceiro">
              <div className="pstat"><b>{propostas.length}</b><span>demonstrações criadas</span></div>
              <div className="pstat"><b>{demosAtivas}</b><span>demonstrações disponíveis</span></div>
              <div className="pstat"><b>{demosReclamadas}</b><span>demonstrações reclamadas</span></div>
              <div className="pstat"><b>{indisponivel ? "—" : vendas.length}</b><span>clientes com pagamento confirmado</span></div>
            </div>
            {demosExpiradas > 0 && <p className="nota">{demosExpiradas} demonstrações expiradas ou já fora do prazo.</p>}
            <CriarPropostaForm tipos={NEGOCIOS.map(({ id, nome, servicos }) => ({ id, nome, servicos }))} />
            <h2>As minhas demonstrações</h2>
            {propostasIndisponiveis && <p className="nota">Não foi possível carregar as demonstrações. Tente novamente mais tarde.</p>}
            {!propostasIndisponiveis && propostas.length === 0 && <p className="nota">Ainda não criou demonstrações. Quando criar uma, poderá acompanhar aqui o seu estado e validade.</p>}
            {propostas.length > 0 && <div className="pcard parceiro-demos-lista"><ul className="conta-pedidos">{propostas.map((p) => <li key={p.id}><span><b>{p.dados_site?.nome || "Negócio sem nome"}</b><br /><small>{p.dados_site?.cidade || "Cidade não indicada"} · {estado(p)}</small></span><em>Criada {data(p.created_at)}<br />{p.estado === "reclamada" ? "Convertida" : `Expira ${data(p.expira_em)}`}</em></li>)}</ul></div>}
            <h2>Vendas com o seu link</h2>
            {indisponivel && <p className="nota">Não foi possível carregar as vendas agora.</p>}
            {!indisponivel && <p className="conta-num"><b>{vendas.length}</b> {vendas.length === 1 ? "venda" : "vendas"}</p>}
            {vendas.length > 0 && <ul className="conta-pedidos">{vendas.map((v, i) => (<li key={i}><span>{v.nome}, {v.cidade}</span><em>{data(v.criadoEm)}</em></li>))}</ul>}
            <p className="nota">As comissões e os pagamentos aparecem aqui quando o programa abrir.</p>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
