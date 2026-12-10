import Link from "next/link";
import { notFound } from "next/navigation";
import { getTipo, getEstilo, ESTILOS } from "@/lib/negocios";
import { PRECO } from "@/lib/config";
import CentrarAtivo from "@/components/CentrarAtivo";
import SiteView from "@/components/SiteView";
import DispositivoToggle from "@/components/DispositivoToggle";

export default function Modelo({ params, searchParams }: { params: { tipo: string }; searchParams: { estilo?: string } }) {
  const t = getTipo(params.tipo);
  if (!t) notFound();
  const estilo = getEstilo(searchParams.estilo);
  return (
    <>
      <DispositivoToggle src={`/embed/${t.id}?estilo=${estilo}`}>
        <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "instagram", facebook: "facebook", tiktok: "tiktok", estilo, ...t.demo }} demo />
      </DispositivoToggle>
      <div className="barra-compra">
        <div className="wrap barra-in">
          <CentrarAtivo className="estilos-sel" role="group" aria-label="Estilo do site">
            {ESTILOS.map((e) => (<Link key={e.id} replace scroll={false} href={`/modelo/${t.id}?estilo=${e.id}`} className={e.id === estilo ? "on" : ""}>{e.nome}</Link>))}
          </CentrarAtivo>
          <div className="linha">
            <Link href="/modelos" className="btn btn-sec">Modelos</Link>
            <Link href={`/comprar/${t.id}?estilo=${estilo}`} className="btn">Quero este site · {PRECO} €</Link>
          </div>
        </div>
      </div>
    </>
  );
}
