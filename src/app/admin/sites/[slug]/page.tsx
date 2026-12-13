import { siteUrl, RENOVACAO } from "@/lib/config";
import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { donosPorSite } from "@/lib/dbAdmin";
import { estadoSite, dataLonga } from "@/lib/conta";
import { valoresEditaveis, versaoSite } from "@/lib/versaoSite";
import EditorAdminForm from "@/components/EditorAdminForm";
import FormConfirmado from "@/components/FormConfirmado";
import { guardar, renovar } from "../../acoes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar site", robots: { index: false, follow: false } };

export default async function Editar({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ ok?: string; erro?: string; renovado?: string; semregisto?: string }> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  await exigirAdmin();
  const s = await db.siteAdmin(slug);
  if (!s) notFound();
  const dono = (await donosPorSite().catch(() => new Map())).get(s.id) as { email: string; renovaEm: string; donoId: string | null } | undefined;
  const e = dono ? estadoSite(dono.renovaEm, s.estado) : null;
  return (
    <div className="admin-corpo">
      <p><Link href="/admin/sites">← Sites</Link> | <a href={siteUrl(s.slug)} target="_blank" rel="noreferrer">Ver o site</a></p>
      <h1>{s.nome}</h1>
      {query.ok && <p className="admin-ok">Guardado. O site já está atualizado.</p>}
      {query.semregisto && <p className="erro">Guardado, mas a ação não ficou no registo do administrador. Falta correr o SQL <code>20261213000000_registo_admin.sql</code> no Supabase.</p>}
      {query.renovado && <p className="admin-ok">Renovado por mais 12 meses e compra registada.</p>}
      {query.erro && <p className="erro">{searchParams.erro}</p>}
      <section className="pcard" style={{ marginBottom: 18 }}>
        <h3>Conta e renovação</h3>
        {dono && e ? (
          <>
            <p className="nota">Cliente: <b>{dono.donoId ? <Link href={`/admin/clientes/${dono.donoId}`}>{dono.email}</Link> : dono.email}</b> · <span className={`conta-badge ${e.tom}`}>{e.rotulo}</span> · alojamento até <b>{dataLonga(dono.renovaEm)}</b></p>
            <FormConfirmado action={renovar} className="linha" titulo="Registar renovação" rotulo={`Registar ${RENOVACAO} € e renovar`} texto={`Vai estender o alojamento de ${s.nome} por mais 12 meses e registar uma compra de ${RENOVACAO} €. Só faça isto se o pagamento já foi recebido.`}>
              <input type="hidden" name="siteId" value={s.id} /><input type="hidden" name="slug" value={s.slug} />
              <label>Pagamento recebido por<select name="metodo" defaultValue="mbway"><option value="mbway">MB WAY</option><option value="multibanco">Multibanco</option><option value="cartao">Cartão</option></select></label>
              <button className="btn btn-sm">Registar renovação ({RENOVACAO} €, +12 meses)</button>
            </FormConfirmado>
          </>
        ) : <p className="nota">Este site não tem dono associado (comprado antes das contas). Associe-o no Supabase, na tabela sites_donos.</p>}
      </section>
      <EditorAdminForm action={guardar} slug={s.slug} versao={versaoSite(s)} inicial={valoresEditaveis(s)} />
    </div>
  );
}
