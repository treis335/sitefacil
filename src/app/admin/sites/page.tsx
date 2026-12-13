import Link from "next/link";
import { siteUrl } from "@/lib/config";
import { exigirAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { donosPorSite } from "@/lib/dbAdmin";
import { estadoSite, dataCurta } from "@/lib/conta";
import { getTipo } from "@/lib/negocios";

export default async function Sites({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await exigirAdmin();
  const params = await searchParams;
  let sites: Awaited<ReturnType<typeof db.listar>> = [];
  let donos = new Map<string, { email: string; renovaEm: string; donoId: string | null }>();
  let falha = "";
  try { [sites, donos] = await Promise.all([db.listar(params.q), donosPorSite().catch(() => donos)]); } catch (e) { falha = (e as Error).message; }
  return (
    <>
      <div className="pseccao"><h2>Sites ({sites.length})</h2></div>
      <form className="linha" style={{ marginBottom: 14 }}><input name="q" placeholder="Pesquisar por nome, cidade, email…" defaultValue={params.q} /><button className="btn">Pesquisar</button></form>
      {falha && <p className="erro">{falha}</p>}
      <div className="tabela-w pcard" style={{ padding: 0 }}>
        <table className="tabela">
          <thead><tr><th>Negócio</th><th>Conta</th><th>Estado</th><th>Renova</th><th></th></tr></thead>
          <tbody>
            {sites.map((s) => {
              const d = donos.get(s.id);
              const e = d ? estadoSite(d.renovaEm, s.estado) : null;
              return (
                <tr key={s.id}>
                  <td><strong>{s.nome}</strong><br /><small>{getTipo(s.tipo)?.nome ?? s.tipo} · {s.cidade} · {s.slug}</small></td>
                  <td>{d ? (d.donoId ? <Link href={`/admin/clientes/${d.donoId}`}>{d.email}</Link> : d.email) : <small>sem dono</small>}</td>
                  <td>{e ? <span className={`conta-badge ${e.tom}`}>{e.rotulo}</span> : s.estado}</td>
                  <td>{d ? dataCurta(d.renovaEm) : "-"}</td>
                  <td><Link href={`/admin/sites/${s.slug}`}>Editar</Link> <a href={siteUrl(s.slug)} target="_blank" rel="noreferrer">Ver</a></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
