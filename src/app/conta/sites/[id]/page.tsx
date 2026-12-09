/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import SiteView from "@/components/SiteView";
import PedidoForm from "@/components/PedidoForm";
import CopiarLink from "@/components/CopiarLink";
import { utilizador } from "@/lib/auth";
import { carregarConta, estadoSite, dataLonga, dataCurta, eur, METODO, ESTADO_PEDIDO } from "@/lib/conta";
import { getTipo, ESTILOS } from "@/lib/negocios";
import { limparTextos } from "@/lib/textos";
import { limparImagens } from "@/lib/imagens";
import { RENOVACAO, siteUrl } from "@/lib/config";

export default async function SiteDetalhe({ params }: { params: { id: string } }) {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { sites, compras, pedidos } = await carregarConta(u.sb);
  const s = sites.find((x) => x.id === params.id);
  if (!s) notFound();
  const e = estadoSite(s.renovaEm, s.estado);
  const { data: tx } = await u.sb.from("sites").select("textos").eq("id", s.id).maybeSingle();
  const { data: im } = await u.sb.from("sites").select("imagens").eq("id", s.id).maybeSingle();
  const d = { ...s.dados, textos: limparTextos(tx?.textos), imagens: limparImagens(im?.imagens, s.id) };
  const minhasCompras = compras.filter((c: any) => c.site_id === s.id);
  const meusPedidos = pedidos.filter((p: any) => p.site_id === s.id);
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const rel = siteUrl(s.slug);
  const endereco = rel.startsWith("http") || !host ? rel : `${h.get("x-forwarded-proto") ?? "https"}://${host}${rel}`;
  const redes = [["Instagram", d.instagram], ["Facebook", d.facebook], ["TikTok", d.tiktok]].filter(([, v]) => v);

  return (
    <>
      <p className="pvoltar"><Link href="/conta/sites">← Os meus sites</Link></p>
      <div className="pdet">
        <div className="pdet-prev">
          <div className="mini mini-grande" aria-hidden><div className="mini-in"><SiteView data={d} demo mini /></div></div>
          <div className="linha"><a className="btn btn-sm" href={endereco}>Abrir o site</a><Link className="btn btn-sm btn-sec" href={`/conta/sites/${s.id}/editar`}>Editar os textos</Link><CopiarLink caminho={endereco} /></div>
        </div>
        <div className="pdet-info">
          <div className="psite-topo"><h2>{d.nome}</h2><span className={`conta-badge ${e.tom}`}>{e.rotulo}</span></div>
          <p className="nota">{getTipo(d.tipo)?.nome ?? d.tipo} · {d.cidade} · estilo {ESTILOS.find((x) => x.id === d.estilo)?.nome ?? "Moderno"}</p>
          <dl className="conta-dados">
            <div><dt>Endereço</dt><dd><a href={endereco}>{endereco}</a></dd></div>
            <div><dt>{e.expirado ? "Expirou em" : "Alojamento pago até"}</dt><dd>{dataLonga(s.renovaEm)}</dd></div>
            <div><dt>Comprado em</dt><dd>{dataLonga(s.comprado)}</dd></div>
          </dl>
          <p className="nota">Renovação: {RENOVACAO} €/ano a partir do 2.º ano. O pagamento por cartão ou MB WAY chega em breve. Avisamos por email antes de expirar.</p>
        </div>
      </div>

      <div className="pgrid pgrid2">
        <section className="pcard">
          <h3>O que está no site</h3>
          <dl className="conta-dados">
            <div><dt>Telefone</dt><dd>{d.telefone}</dd></div>
            {d.email && <div><dt>Email do site</dt><dd>{d.email}</dd></div>}
            {d.morada && <div><dt>Morada</dt><dd>{d.morada}</dd></div>}
            {d.horario && <div><dt>Horário</dt><dd>{d.horario}</dd></div>}
            {redes.length > 0 && <div><dt>Redes sociais</dt><dd>{redes.map(([n, v]) => `${n}: ${v}`).join(" · ")}</dd></div>}
          </dl>
          {d.servicos.length > 0 && <><p className="pmini">Serviços</p><ul className="pchips">{d.servicos.map((x) => (<li key={x}>{x}</li>))}</ul></>}
          <p className="nota">Os textos do site (títulos, subtítulos, descrições) pode editá-los já em <Link href={`/conta/sites/${s.id}/editar`}>Editar os textos</Link>. Para mudar o resto (contactos, fotos, serviços), peça-nos a alteração. Tratamos nós.</p>
          <PedidoForm siteId={s.id} />
        </section>

        <section className="pcard">
          <h3>Pedidos de alteração</h3>
          {meusPedidos.length === 0 ? <p className="nota">Ainda não pediu nenhuma alteração a este site.</p> : (
            <ul className="conta-pedidos">
              {meusPedidos.map((p: any) => (<li key={p.id}><span>{p.texto}</span><em>{ESTADO_PEDIDO[p.estado] ?? p.estado} · {dataCurta(p.criado_em)}</em>{p.resposta && <span className="presposta">Resposta: {p.resposta}</span>}</li>))}
            </ul>
          )}
          <h3 style={{ marginTop: 22 }}>Compras deste site</h3>
          {minhasCompras.length === 0 ? <p className="nota">Sem compras registadas.</p> : (
            <ul className="conta-pedidos">
              {minhasCompras.map((c: any) => (<li key={c.id}><span>{c.descricao}</span><em>{eur(c.valor_cent)} · {METODO[c.metodo] ?? c.metodo} · {dataCurta(c.criado_em)}</em></li>))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
