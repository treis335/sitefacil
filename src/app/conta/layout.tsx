import Link from "next/link";
import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import ContaNav from "@/components/ContaNav";
import SairBotao from "@/components/SairBotao";
import InstalarApp from "@/components/InstalarApp";
import Ico from "@/components/Icones";
import { utilizador } from "@/lib/auth";
import { fundoDe, inicialDe, primeiroNome } from "@/lib/avatar";
import { MARCA } from "@/lib/config";

export const metadata = { title: `A minha conta | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ContaLayout({ children }: { children: React.ReactNode }) {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  await u.sb.rpc("reivindicar_sites");
  return (
    <>
      <Topo escuro />
      <main className="painel">
        <div className="wrap pgrade">
          <aside className="plateral">
            <div className="pperfil">
              <span className="av av-g" style={{ background: fundoDe(u.email) }}>{inicialDe(u.nome, u.email)}</span>
              <div><strong>{u.nome || primeiroNome("", u.email)}</strong><span>{u.email}</span></div>
            </div>
            <ContaNav />
            <div className="plateral-fim">
              {u.papel === "parceiro" && <Link href="/parceiro" className="plink"><Ico n="estrela" size={18} />Área de parceiro</Link>}
              {u.papel === "admin" && <Link href="/admin" className="plink"><Ico n="escudo" size={18} />Administração</Link>}
              <SairBotao completo />
            </div>
          </aside>
          <div className="pconteudo"><InstalarApp />{children}</div>
        </div>
      </main>
      <Rodape />
    </>
  );
}
