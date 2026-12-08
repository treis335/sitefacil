import Link from "next/link";
import { redirect } from "next/navigation";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import ContaNav from "@/components/ContaNav";
import SairBotao from "@/components/SairBotao";
import { utilizador } from "@/lib/auth";
import { MARCA } from "@/lib/config";

export const metadata = { title: `A minha conta | ${MARCA}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ContaLayout({ children }: { children: React.ReactNode }) {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  await u.sb.rpc("reivindicar_sites");
  const primeiro = (u.nome || u.email.split("@")[0]).split(" ")[0];
  return (
    <>
      <Topo escuro />
      <main className="painel">
        <div className="wrap">
          <div className="painel-cab">
            <div><p className="painel-sub">{u.email}</p><h1>Olá, {primeiro}</h1></div>
            <div className="linha">
              {u.papel === "parceiro" && <Link href="/parceiro" className="btn btn-sm btn-sec">Área de parceiro</Link>}
              {u.papel === "admin" && <Link href="/admin" className="btn btn-sm btn-sec">Administração</Link>}
              <SairBotao />
            </div>
          </div>
          <ContaNav />
          {children}
        </div>
      </main>
      <Rodape />
    </>
  );
}
