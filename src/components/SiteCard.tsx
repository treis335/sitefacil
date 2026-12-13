import Link from "next/link";
import SiteView from "./SiteView";
import MiniLazy from "./MiniLazy";
import Ico from "./Icones";
import BotaoPagar from "./BotaoPagar";
import { PRECO } from "@/lib/config";
import { getTipo } from "@/lib/negocios";
import { estadoSite, dataLonga, type SiteConta } from "@/lib/conta";

// Cartão de um site na área do cliente: miniatura real, estado e quanto falta para a renovação.
export default function SiteCard({ s }: { s: SiteConta }) {
  const e = estadoSite(s.renovaEm, s.estado);
  const resta = Math.max(0, Math.min(1, e.dias / 365));
  if (e.pendente) {
    // Ainda por pagar: o cartão não leva a lado nenhum, só ao pagamento.
    return (
      <div className="psite pcard">
        <MiniLazy><div className="mini-in"><SiteView data={s.dados} demo mini thumb /></div></MiniLazy>
        <div className="psite-info">
          <div className="psite-topo"><h3>{s.dados.nome}</h3><span className={`conta-badge ${e.tom}`}><i className="pdot" />{e.rotulo}</span></div>
          <p className="nota">{getTipo(s.dados.tipo)?.nome ?? s.dados.tipo} · {s.dados.cidade}</p>
          <p className="psite-data">O site só fica online depois de pago. Já guardámos os seus dados e fotos.</p>
          <BotaoPagar siteId={s.id} modo="pagar" rotulo={`Pagar ${PRECO} €`} pequeno={false} />
        </div>
      </div>
    );
  }
  return (
    <Link href={`/conta/sites/${s.id}`} className="psite pcard">
      <MiniLazy><div className="mini-in"><SiteView data={s.dados} demo mini thumb /></div></MiniLazy>
      <div className="psite-info">
        <div className="psite-topo"><h3>{s.dados.nome}</h3><span className={`conta-badge ${e.tom}`}><i className="pdot" />{e.rotulo}</span></div>
        <p className="nota">{getTipo(s.dados.tipo)?.nome ?? s.dados.tipo} · {s.dados.cidade}</p>
        {s.dominios.length > 0 ? (
          <div className="psite-dominio">
            <span className="psite-dominio-icone" aria-hidden>www</span>
            <span className="psite-dominio-texto">
              <strong>{s.dominios[0].dominio}</strong>
              <small>{s.dominios.length > 1 ? `+ ${s.dominios.length - 1} domínio(s)` : s.dominios[0].estado === "ativo" ? "Domínio ativo" : s.dominios[0].estado === "validacao_pendente" ? "Aguarda validação do titular" : s.dominios[0].estado === "expirado" ? "Domínio expirado" : "Domínio em preparação"}</small>
            </span>
          </div>
        ) : (
          <div className="psite-dominio psite-dominio-vazio">
            <span className="psite-dominio-icone" aria-hidden>www</span>
            <span className="psite-dominio-texto"><strong>Sem domínio próprio</strong><small>Usa o endereço SiteFácil</small></span>
          </div>
        )}
        <div className={`pbarra ${e.tom}`} role="img" aria-label={`${e.expirado ? "Expirado" : `Faltam ${e.dias} dias para a renovação`}`}><i style={{ width: `${Math.max(4, resta * 100)}%` }} /></div>
        <p className="psite-data">{e.expirado ? "Expirou em" : "Alojamento até"} <b>{dataLonga(s.renovaEm)}</b></p>
        <span className="psite-ver">Gerir este site<Ico n="seta" size={16} /></span>
      </div>
    </Link>
  );
}
