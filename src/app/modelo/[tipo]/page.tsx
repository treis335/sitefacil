import Link from "next/link";
import { notFound } from "next/navigation";
import { getTipo, getEstilo, ESTILOS, MODELOS_RECOMENDADOS, MODELOS_DESTAQUE } from "@/lib/negocios";
import { PRECO } from "@/lib/config";
import SiteView from "@/components/SiteView";
import DispositivoToggle from "@/components/DispositivoToggle";

export default async function Modelo({ params, searchParams }: { params: Promise<{ tipo: string }>; searchParams: Promise<{ estilo?: string }> }) {
  const [{ tipo }, query] = await Promise.all([params, searchParams]);
  const t = getTipo(tipo);
  if (!t) notFound();
  const recomendados = MODELOS_RECOMENDADOS[t.id] ?? ["moderno", "elegante", "minimal"];
  const modeloDestaque = MODELOS_DESTAQUE[t.id as keyof typeof MODELOS_DESTAQUE];
  const estiloInicial = modeloDestaque?.estilo ?? recomendados[0] ?? "moderno";
  const estilo = query.estilo ? getEstilo(query.estilo) : getEstilo(estiloInicial);
  const estilosPrincipais = recomendados.flatMap((id) => {
    const estilo = ESTILOS.find((item) => item.id === id);
    return estilo ? [estilo] : [];
  });
  const estilosAdicionais = ESTILOS.filter((item) => !recomendados.includes(item.id));
  return (
    <>
      <DispositivoToggle src={`/embed/${t.id}?estilo=${estilo}`}>
        <SiteView data={{ tipo: t.id, email: "", servicos: t.servicos, instagram: "instagram", facebook: "facebook", tiktok: "tiktok", estilo, ...t.demo }} demo />
      </DispositivoToggle>
      <div className="barra-compra">
        <div className="wrap barra-in">
          <div className="seletor-estilos-modelo">
            <div className="estilos-sel" role="group" aria-label="Estilos recomendados">
              {estilosPrincipais.map((e) => (<Link key={e.id} replace scroll={false} href={`/modelo/${t.id}?estilo=${e.id}`} className={e.id === estilo ? "on" : ""}>{e.nome}</Link>))}
            </div>
            <details className="estilos-extra">
              <summary>Explorar mais {estilosAdicionais.length} estilos</summary>
              <div className="estilos-extra-lista" role="group" aria-label="Estilos adicionais">
                {estilosAdicionais.map((e) => (<Link key={e.id} replace scroll={false} href={`/modelo/${t.id}?estilo=${e.id}`} className={e.id === estilo ? "on" : ""} aria-current={e.id === estilo ? "page" : undefined}>{e.nome}<span>{e.desc}</span></Link>))}
              </div>
            </details>
          </div>
          <div className="linha">
            <Link href="/modelos" className="btn btn-sec">Modelos</Link>
            <Link href={`/comprar/${t.id}?estilo=${estilo}`} className="btn">Quero este site · {PRECO} €</Link>
          </div>
        </div>
      </div>
    </>
  );
}
