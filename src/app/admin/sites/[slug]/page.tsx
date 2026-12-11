import { siteUrl } from "@/lib/config";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { exigirAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { ESTILOS } from "@/lib/negocios";
import { donosPorSite } from "@/lib/dbAdmin";
import { estadoSite, dataLonga } from "@/lib/conta";
import { RENOVACAO } from "@/lib/config";
import { guardar, renovar } from "../../acoes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar site", robots: { index: false, follow: false } };

export default async function Editar({ params, searchParams }: { params: { slug: string }; searchParams: { ok?: string; erro?: string; renovado?: string } }) {
  await exigirAdmin();
  const s = await db.siteAdmin(params.slug);
  if (!s) notFound();
  const dono = (await donosPorSite().catch(() => new Map())).get(s.id) as { email: string; renovaEm: string } | undefined;
  const e = dono ? estadoSite(dono.renovaEm, s.estado) : null;
  return (
    <div className="admin-corpo">
      <p><Link href="/admin/sites">← Sites</Link> | <a href={siteUrl(s.slug)} target="_blank" rel="noreferrer">Ver o site</a></p>
      <h1>{s.nome}</h1>
      {searchParams.ok && <p className="admin-ok">Guardado. O site já está atualizado.</p>}
      {searchParams.renovado && <p className="admin-ok">Renovado por mais 12 meses e compra registada.</p>}
      {searchParams.erro && <p className="erro">{searchParams.erro === "1" ? "Preencha nome, cidade e telefone." : searchParams.erro}</p>}
      <section className="pcard" style={{ marginBottom: 18 }}>
        <h3>Conta e renovação</h3>
        {dono && e ? (
          <>
            <p className="nota">Dono: <b>{dono.email}</b> · <span className={`conta-badge ${e.tom}`}>{e.rotulo}</span> · alojamento até <b>{dataLonga(dono.renovaEm)}</b></p>
            <form action={renovar} className="linha">
              <input type="hidden" name="siteId" value={s.id} /><input type="hidden" name="slug" value={s.slug} />
              <label>Pagamento recebido por<select name="metodo" defaultValue="mbway"><option value="mbway">MB WAY</option><option value="multibanco">Multibanco</option><option value="cartao">Cartão</option></select></label>
              <button className="btn btn-sm">Registar renovação ({RENOVACAO} €, +12 meses)</button>
            </form>
          </>
        ) : <p className="nota">Este site não tem dono associado (comprado antes das contas). Associe-o no Supabase, na tabela sites_donos.</p>}
      </section>
      <form action={guardar} className="form">
        <input type="hidden" name="slug" value={s.slug} />
        <label>Nome<input name="nome" required defaultValue={s.nome} /></label>
        <div className="duplo">
          <label>Cidade<input name="cidade" required defaultValue={s.cidade} /></label>
          <label>Telefone<input name="telefone" required defaultValue={s.telefone} /></label>
        </div>
        <label>Email<input name="email" defaultValue={s.email} /></label>
        <label>Morada<input name="morada" defaultValue={s.morada} /></label>
        <label>Horário<input name="horario" defaultValue={s.horario} /></label>
        <label>Descrição<textarea name="descricao" rows={4} defaultValue={s.descricao} /></label>
        <label>Serviços (um por linha)<textarea name="servicos" rows={6} defaultValue={s.servicos.join("\n")} /></label>
        <div className="duplo">
          <label>Instagram<input name="instagram" defaultValue={s.instagram} /></label>
          <label>Facebook<input name="facebook" defaultValue={s.facebook} /></label>
        </div>
        <label>TikTok<input name="tiktok" defaultValue={s.tiktok} /></label>
        <div className="duplo">
          <label>Estilo<select name="estilo" defaultValue={s.estilo}>{ESTILOS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}</select></label>
          <label>Estado<select name="estado" defaultValue={s.estado}><option value="publicado">Publicado</option><option value="suspenso">Suspenso (offline)</option></select></label>
        </div>
        {s.ref && <p className="nota">Parceiro que recomendou: {s.ref}</p>}
        <button className="btn btn-grande">Guardar alterações</button>
      </form>
    </div>
  );
}
