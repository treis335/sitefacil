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
      <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, ...t.demo }} />
      <div className="barra-compra">
        <Link href="/" className="btn btn-sec">Voltar</Link>
        <Link href={`/comprar/${t.id}`} className="btn">Quero este site · {PRECO} €</Link>
      </div>
    </>
  );
}
