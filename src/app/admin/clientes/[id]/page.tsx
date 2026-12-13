/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";
import { clienteDetalhe } from "@/lib/dbAdmin";
import { dataCurta, dataLonga, eur, estadoSite, metodoDe, ESTADO_COMPRA, ESTADO_PEDIDO } from "@/lib/conta";
import { getTipo } from "@/lib/negocios";
import { fundoDe, inicialDe } from "@/lib/avatar";
import FormConfirmado from "@/components/FormConfirmado";
import { mudarPapel } from "../../acoes";

export const dynamic = "force-dynamic";

export default async function Cliente({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const adm = await exigirAdmin();
  const c = await clienteDetalhe(id).catch(() => null);
  if (!c) notFound();
  const pago = c.compras.filter((x: any) => x.estado === "pago" && x.metodo !== "teste").reduce((t: number, x: any) => t + x.valor_cent, 0);
  const proprio = adm.via === "conta" && adm.id === c.id;
  return (
    <>
      <p><Link href="/admin/clientes">← Clientes</Link></p>
      <section className="cli-cab pcard">
        <span className="av av-g" style={{ background: fundoDe(c.email) }}>{inicialDe(c.nome, c.email)}</span>
        <div><h2>{c.nome || c.email}</h2><p className="nota">{c.email} · conta criada {dataLonga(c.criadoEm)}{c.ultimaEntrada ? ` · última entrada ${dataCurta(c.ultimaEntrada)}` : ""}</p></div>
        <dl className="cli-nums">
          <div><dt>Sites</dt><dd>{c.sites.length}</dd></div><div><dt>Pago</dt><dd>{eur(pago)}</dd></div><div><dt>Pedidos</dt><dd>{c.pedidos.length}</dd></div>
        </dl>
      </section>
      {query.ok && <p className="admin-ok">Guardado.</p>}
      {query.erro && <p className="erro">{searchParams.erro}</p>}

      <div className="pseccao"><h2>Sites deste cliente</h2></div>
      {c.sites.length === 0 ? <div className="pcard"><p className="nota">Ainda não tem sites.</p></div> : (
        <div className="pgrid pgrid2">{c.sites.map(({ site, renovaEm }: any) => { const e = estadoSite(renovaEm, site.estado); return (
          <article key={site.id} className="pcard">
            <div className="psite-topo"><h3>{site.nome}</h3><span className={`conta-badge ${e.tom}`}>{e.rotulo}</span></div>
            <p className="nota">{getTipo(site.tipo)?.nome ?? site.tipo} · {site.cidade} · renova {dataCurta(renovaEm)}</p>
            <div className="linha"><Link className="btn btn-sm" href={`/admin/sites/${site.slug}`}>Gerir</Link><a className="btn btn-sec btn-sm" href={`/s/${site.slug}`} target="_blank" rel="noreferrer">Ver o site</a></div>
          </article>
        ); })}</div>
      )}

      <div className="pseccao"><h2>Compras</h2></div>
      <div className="pcard">{c.compras.length === 0 ? <p className="nota">Sem compras.</p> : (
        <ul className="conta-pedidos">{c.compras.map((x: any) => (<li key={x.id}><b>{x.descricao}</b><em>{eur(x.valor_cent)} · {metodoDe(x)} · {ESTADO_COMPRA[x.estado] ?? x.estado} · {dataCurta(x.criado_em)}</em></li>))}</ul>
      )}</div>

      <div className="pseccao"><h2>Pedidos de alteração</h2><Link href="/admin/pedidos">Responder nos pedidos</Link></div>
      <div className="pcard">{c.pedidos.length === 0 ? <p className="nota">Sem pedidos.</p> : (
        <ul className="conta-pedidos">{c.pedidos.map((x: any) => (<li key={x.id}><b>{x.site?.nome ?? "Site"}</b><span>{x.texto}</span><em>{ESTADO_PEDIDO[x.estado] ?? x.estado} · {dataCurta(x.criado_em)}</em>{x.resposta && <span className="presposta">Resposta: {x.resposta}</span>}</li>))}</ul>
      )}</div>

      <div className="pseccao"><h2>Acesso e papel</h2></div>
      <FormConfirmado action={mudarPapel} className="pcard form" titulo="Mudar o papel desta conta" rotulo="Confirmar a mudança" perigo
        texto={`Vai alterar o papel de ${c.email}. Isto muda o que a pessoa pode ver e fazer na app.`} exigir={{ campo: "papel", valor: "admin", frase: "ADMIN" }}>
        <input type="hidden" name="id" value={c.id} /><input type="hidden" name="volta" value={`/admin/clientes/${c.id}`} />
        <div className="duplo">
          <label>Papel<select name="papel" defaultValue={c.papel}><option value="cliente">Cliente</option><option value="parceiro">Parceiro</option><option value="admin">Administrador</option></select></label>
          <label>Código de parceiro<input name="codigo" defaultValue={c.codigoRef} placeholder="só para parceiros" maxLength={30} /></label>
        </div>
        {proprio && <p className="nota">Esta é a sua conta: não pode retirar o seu próprio acesso de administrador.</p>}
        <button className="btn btn-sm">Guardar papel</button>
      </FormConfirmado>
    </>
  );
}
