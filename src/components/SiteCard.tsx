import Link from "next/link";
import SiteView from "./SiteView";
import MiniLazy from "./MiniLazy";
import { getTipo } from "@/lib/negocios";
import { estadoSite, dataLonga, type SiteConta } from "@/lib/conta";

// Cartão de um site na área do cliente: miniatura real do site, estado e data de renovação.
export default function SiteCard({ s }: { s: SiteConta }) {
  const e = estadoSite(s.renovaEm, s.estado);
  return (
    <Link href={`/conta/sites/${s.id}`} className="psite pcard">
      <MiniLazy><div className="mini-in"><SiteView data={s.dados} demo mini thumb /></div></MiniLazy>
      <div className="psite-info">
        <div className="psite-topo"><h3>{s.dados.nome}</h3><span className={`conta-badge ${e.tom}`}>{e.rotulo}</span></div>
        <p className="nota">{getTipo(s.dados.tipo)?.nome ?? s.dados.tipo} · {s.dados.cidade}</p>
        <p className="psite-data">{e.expirado ? "Expirou em" : "Alojamento até"} <b>{dataLonga(s.renovaEm)}</b></p>
        <span className="psite-ver">Gerir este site →</span>
      </div>
    </Link>
  );
}
