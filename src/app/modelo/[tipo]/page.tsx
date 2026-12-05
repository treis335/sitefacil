import Link from "next/link";
import { notFound } from "next/navigation";
import { getTipo } from "@/lib/negocios";
import { PRECO } from "@/lib/config";
import SiteView from "@/components/SiteView";

export default function Modelo({ params }: { params: { tipo: string } }) {
  const t = getTipo(params.tipo);
  if (!t) notFound();
  return (
    <>
      <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "instagram", facebook: "facebook", tiktok: "tiktok", ...t.demo }} demo />
      <div className="barra-compra">
        <div className="wrap barra-in">
          <div className="barra-txt"><strong>Modelo {t.nome}</strong><span>Site completo por {PRECO} €</span></div>
          <div className="linha">
            <Link href="/#modelos" className="btn btn-sec">Outros modelos</Link>
            <Link href={`/comprar/${t.id}`} className="btn">Quero este site</Link>
          </div>
        </div>
      </div>
    </>
  );
}
