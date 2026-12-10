import { siteUrl } from "@/lib/config";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ehAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { ESTILOS } from "@/lib/negocios";
import { guardar } from "../acoes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar site", robots: { index: false, follow: false } };

export default async function Editar({ params, searchParams }: { params: { slug: string }; searchParams: { ok?: string; erro?: string } }) {
  if (!ehAdmin()) redirect("/admin");
  const s = await db.siteAdmin(params.slug);
  if (!s) notFound();
  return (
    <main className="wrap estreito admin">
      <p><Link href="/admin">Voltar à lista</Link> | <a href={siteUrl(s.slug)} target="_blank" rel="noreferrer">Ver o site</a></p>
      <h1>{s.nome}</h1>
      {searchParams.ok && <p className="admin-ok">Guardado. O site já está atualizado.</p>}
      {searchParams.erro && <p className="erro">Preencha nome, cidade e telefone.</p>}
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
    </main>
  );
}
