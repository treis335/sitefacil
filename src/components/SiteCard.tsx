import Link from "next/link";
import SiteView from "./SiteView";
import MiniLazy from "./MiniLazy";
import Ico from "./Icones";
import { getTipo } from "@/lib/negocios";
import { estadoSite, dataLonga, type SiteConta } from "@/lib/conta";

// Cartão de um site na área do cliente: miniatura real, estado e quanto falta para a renovação.
export default function SiteCard({ s }: { s: SiteConta }) {
  const e = estadoSite(s.renovaEm, s.estado);
  const resta = Math.max(0, Math.min(1, e.dias / 365));
  return (
    <Link href={`/conta/sites/${s.id}`} className="psite pcard">
      <MiniLazy><div className="mini-in"><SiteView data={s.dados} demo mini thumb /></div></MiniLazy>
      <div className="psite-info">
        <div className="psite-topo"><h3>{s.dados.nome}</h3><span className={`conta-badge ${e.tom}`}><i className="pdot" />{e.rotulo}</span></div>
        <p className="nota">{getTipo(s.dados.tipo)?.nome ?? s.dados.tipo} · {s.dados.cidade}</p>
        <div className={`pbarra ${e.tom}`} role="img" aria-label={`${e.expirado ? "Expirado" : `Faltam ${e.dias} dias para a renovação`}`}><i style={{ width: `${Math.max(4, resta * 100)}%` }} /></div>
        <p className="psite-data">{e.expirado ? "Expirou em" : "Alojamento até"} <b>{dataLonga(s.renovaEm)}</b></p>
        <span className="psite-ver">Gerir este site<Ico n="seta" size={16} /></span>
      </div>
    </Link>
  );
}
