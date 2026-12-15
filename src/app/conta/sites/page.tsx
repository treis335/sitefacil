import Link from "next/link";
import { redirect } from "next/navigation";
import SitesLista from "@/components/SitesLista";
import { utilizador } from "@/lib/auth";
import { carregarConta } from "@/lib/conta";

export default async function Sites() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const { sites, erroSites } = await carregarConta(u.sb, { compras: false, pedidos: false });
  return (
    <>
      <div className="pseccao"><h2>Os meus sites</h2><Link href="/modelos" className="btn btn-sm">Criar outro site</Link></div>
      {erroSites && <p className="nota">A área de cliente está a ser preparada. Volte a tentar daqui a pouco.</p>}
      {!erroSites && <SitesLista sites={sites} />}
    </>
  );
}
