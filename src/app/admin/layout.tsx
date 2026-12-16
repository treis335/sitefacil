import Link from "next/link";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import ContaNav, { type ItemNav } from "@/components/ContaNav";
import Ico from "@/components/Icones";
import { adminAtual, adminConfigurado, senhaAtiva } from "@/lib/admin";
import { utilizador } from "@/lib/auth";
import { contarPedidos } from "@/lib/dbAdmin";
import { entrar, sair } from "./acoes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administração", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!adminConfigurado())
    return (
      <main className="wrap estreito admin">
        <h1>Administração</h1>
        <p>Para ativar, junte esta variável na Vercel (Settings, Environment Variables) e faça Redeploy:</p>
        <ul><li><code>SUPABASE_SERVICE_KEY</code>: chave secreta (service role) do Supabase</li></ul>
        <p className="nota">Opcional: <code>ADMIN_PASSWORD</code> (8 ou mais caracteres) permite entrar também com uma palavra-passe.</p>
      </main>
    );
  const a = await adminAtual();
  if (!a) {
    const u = await utilizador();
    return (
      <main className="wrap estreito admin">
        <h1>Administração</h1>
        {u ? (
          <>
            <p>Sessão iniciada como <b>{u.email}</b>, mas esta conta ainda não tem acesso de administração.</p>
            <p><Link className="btn btn-sec" href="/conta">Ir para a minha conta</Link></p>
          </>
        ) : (
          <p><Link className="btn" href="/entrar?next=/admin">Entrar com a minha conta</Link></p>
        )}
        {senhaAtiva() && (
          <>
            <p className="nota">Ou use a palavra-passe de administração:</p>
            <form action={entrar} className="form">
              <label>Palavra-passe<input name="password" type="password" required autoComplete="current-password" /></label>
              <button className="btn btn-sec">Entrar</button>
            </form>
          </>
        )}
      </main>
    );
  }
  let novos = 0;
  try { novos = (await contarPedidos()).novo; } catch {}
  const itens: ItemNav[] = [["/admin", "Resumo", "casa"], ["/admin/lancamento", "Lançamento", "escudo"], ["/admin/operacoes", "Operações", "relogio"], ["/admin/pedidos", "Pedidos", "chat", novos], ["/admin/clientes", "Clientes", "utilizador"], ["/admin/sites", "Sites", "globo"], ["/admin/propostas", "Propostas", "lapis"], ["/admin/oportunidades", "Oportunidades", "globo"], ["/admin/integracoes", "Integrações", "escudo"], ["/admin/compras", "Compras", "recibo"], ["/admin/registo", "Registo", "escudo"]];
  return (
    <>
      <Topo escuro />
      <main className="painel painel-admin">
        <div className="wrap">
        <div className="admin-faixa" role="note"><Ico n="escudo" size={18} /><b>Modo administração</b><span>Vê os dados de todos os clientes. Tenha cuidado ao alterar.</span></div>
        <div className="pgrade">
          <aside className="plateral">
            <div className="pperfil">
              <span className="av av-g" style={{ background: "linear-gradient(135deg,#7c3aed,#3b0f8c)" }}><Ico n="escudo" size={24} /></span>
              <div><strong>Administração</strong><span>{a.via === "conta" ? a.email : "Palavra-passe"}</span><em className="adm-tag">ADMIN</em></div>
            </div>
            <ContaNav itens={itens} raiz="/admin" rotulo="Administração" />
            <div className="plateral-fim">
              {a.via === "conta" && <Link href="/conta" className="plink"><Ico n="utilizador" size={18} />Ir para a minha conta de cliente</Link>}
              <form action={sair}><button className="btn btn-sec btn-sm btn-bloco">Terminar sessão</button></form>
            </div>
          </aside>
          <div className="pconteudo">{children}</div>
        </div>
        </div>
      </main>
      <Rodape />
    </>
  );
}
