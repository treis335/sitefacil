import Link from "next/link";
import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import PageHero from "@/components/PageHero";
import PedidoForm from "@/components/PedidoForm";
import SairBotao from "@/components/SairBotao";
import { utilizador } from "@/lib/auth";
import { getTipo } from "@/lib/negocios";
import { MARCA, RENOVACAO, siteUrl } from "@/lib/config";

export const metadata = { title: `A minha conta | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/* eslint-disable @typescript-eslint/no-explicit-any */
const data = (d: string) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });
const ESTADO_PEDIDO: Record<string, string> = { novo: "Recebido", em_curso: "Em curso", feito: "Feito" };

export default async function Conta() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  await u.sb.rpc("reivindicar_sites");
  const { data: donos, error } = await u.sb.from("sites_donos").select("site_id, renova_em, sites(id, slug, nome, cidade, tipo, estado)").order("criado_em", { ascending: false });
  const { data: pedidos } = await u.sb.from("pedidos_alteracao").select("id, site_id, texto, estado, criado_em").order("criado_em", { ascending: false }).limit(30);
  const itens = (donos ?? []).map((d: any) => ({ ...d, site: Array.isArray(d.sites) ? d.sites[0] : d.sites })).filter((d: any) => d.site);
  const agora = Date.now();

  return (
    <>
      <Topo escuro />
      <main>
        <PageHero titulo="A minha conta" sub={u.email}>
          <div className="linha">
            {u.papel === "parceiro" && <Link href="/parceiro" className="btn btn-sm">Área de parceiro</Link>}
            {u.papel === "admin" && <Link href="/admin" className="btn btn-sm">Administração</Link>}
            <SairBotao />
          </div>
        </PageHero>
        <section className="sec">
          <div className="wrap estreito">
            <h2>Os meus sites</h2>
            {error && <p className="nota">A área de cliente está a ser preparada. Volte a tentar daqui a pouco.</p>}
            {!error && itens.length === 0 && (
              <div className="conta-vazio">
                <p>Ainda não tem sites nesta conta.</p>
                <p className="nota">Se acabou de comprar, confirme que entrou com o mesmo email da compra. Se ainda não tem site, veja os <Link href="/modelos">modelos</Link>.</p>
              </div>
            )}
            {itens.map((d: any) => {
              const s = d.site;
              const dias = Math.ceil((new Date(d.renova_em).getTime() - agora) / 86400000);
              const expirado = dias < 0;
              const brevemente = !expirado && dias <= 30;
              const meus = (pedidos ?? []).filter((p: any) => p.site_id === s.id);
              return (
                <article key={s.id} className="conta-site">
                  <div className="conta-topo">
                    <div>
                      <h3>{s.nome}</h3>
                      <p className="nota">{getTipo(s.tipo)?.nome ?? s.tipo} · {s.cidade}</p>
                    </div>
                    <span className={`conta-badge ${s.estado !== "publicado" || expirado ? "mau" : brevemente ? "aviso" : "bom"}`}>
                      {s.estado !== "publicado" ? "Suspenso" : expirado ? "Expirado" : brevemente ? `Renova em ${dias} dias` : "Online"}
                    </span>
                  </div>
                  <dl className="conta-dados">
                    <div><dt>Endereço</dt><dd><a href={siteUrl(s.slug)}>{siteUrl(s.slug)}</a></dd></div>
                    <div><dt>{expirado ? "Expirou em" : "Alojamento até"}</dt><dd>{data(d.renova_em)}</dd></div>
                  </dl>
                  <div className="linha">
                    <a className="btn btn-sm" href={siteUrl(s.slug)}>Ver o site</a>
                    <PedidoForm siteId={s.id} />
                  </div>
                  <p className="nota">Renovação: {RENOVACAO} €/ano. O pagamento da renovação por cartão ou MB WAY chega em breve. Avisamos por email antes de expirar.</p>
                  {meus.length > 0 && (
                    <ul className="conta-pedidos">
                      {meus.slice(0, 5).map((p: any) => (<li key={p.id}><span>{p.texto}</span><em>{ESTADO_PEDIDO[p.estado] ?? p.estado} · {data(p.criado_em)}</em></li>))}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
