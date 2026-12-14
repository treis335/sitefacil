import Link from "next/link";
import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import PageHero from "@/components/PageHero";
import SairBotao from "@/components/SairBotao";
import { utilizador } from "@/lib/auth";
import { db } from "@/lib/db";
import { MARCA, SITE_URL } from "@/lib/config";
import { NEGOCIOS } from "@/lib/negocios";
import CriarPropostaForm from "@/components/CriarPropostaForm";

export const metadata = { title: `Área de parceiro | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const data = (d: string) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" });

export default async function Parceiro() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  if (u.papel !== "parceiro" && u.papel !== "admin") redirect("/conta");
  let vendas: { nome: string; cidade: string; criadoEm: string }[] = [];
  let indisponivel = false;
  if (u.codigoRef) { try { vendas = await db.vendasPorRef(u.codigoRef); } catch { indisponivel = true; } }
  const link = u.codigoRef ? `${SITE_URL}/?ref=${u.codigoRef}` : "";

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
            <CriarPropostaForm tipos={NEGOCIOS.map(({ id, nome, servicos }) => ({ id, nome, servicos }))} />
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
