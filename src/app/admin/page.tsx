import { siteUrl } from "@/lib/config";
import Link from "next/link";
import { adminConfigurado, ehAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { getTipo } from "@/lib/negocios";
import { entrar, sair } from "./acoes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administração", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: { q?: string; erro?: string } }) {
  if (!adminConfigurado())
    return (
      <main className="wrap estreito admin">
        <h1>Administração</h1>
        <p>Para ativar, junte estas variáveis na Vercel (Settings, Environment Variables) e faça Redeploy:</p>
        <ul><li><code>ADMIN_PASSWORD</code>: palavra-passe com 8 ou mais caracteres</li><li><code>SUPABASE_SERVICE_KEY</code>: chave secreta (service role) do Supabase</li></ul>
      </main>
    );
  if (!ehAdmin())
    return (
      <main className="wrap estreito admin">
        <h1>Administração</h1>
        <form action={entrar} className="form">
          <label>Palavra-passe<input name="password" type="password" required autoComplete="current-password" /></label>
          {searchParams.erro && <p className="erro">Palavra-passe errada.</p>}
          <button className="btn">Entrar</button>
        </form>
      </main>
    );

  let sites: Awaited<ReturnType<typeof db.listar>> = [];
  let falha = "";
  try { sites = await db.listar(searchParams.q); } catch (e) { falha = (e as Error).message; }

  return (
    <main className="wrap admin">
      <div className="admin-topo">
        <h1>Sites ({sites.length})</h1>
        <form action={sair}><button className="btn btn-sec btn-sm">Sair</button></form>
      </div>
      <form className="linha"><input name="q" placeholder="Pesquisar por nome, cidade, email…" defaultValue={searchParams.q} /><button className="btn">Pesquisar</button></form>
      {falha && <p className="erro">{falha}</p>}
      <div className="tabela-w">
        <table className="tabela">
          <thead><tr><th>Negócio</th><th>Tipo</th><th>Cidade</th><th>Estado</th><th>Criado</th><th></th></tr></thead>
          <tbody>
            {sites.map((s) => (
              <tr key={s.id}>
                <td><strong>{s.nome}</strong><br /><small>{s.slug}</small></td>
                <td>{getTipo(s.tipo)?.nome ?? s.tipo}</td><td>{s.cidade}</td><td>{s.estado}</td>
                <td>{new Date(s.criadoEm).toLocaleDateString("pt-PT")}</td>
                <td><Link href={`/admin/${s.slug}`}>Editar</Link> <a href={siteUrl(s.slug)} target="_blank" rel="noreferrer">Ver</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
