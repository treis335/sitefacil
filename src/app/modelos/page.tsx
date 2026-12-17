import Link from "next/link";
import { NEGOCIOS, ESTILOS, GRUPOS, NOVOS, MAIS_USADOS, BOM_PARA } from "@/lib/negocios";
import { MARCA } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import GaleriaFiltro from "@/components/GaleriaFiltro";
import EstilosPorAtividade from "@/components/EstilosPorAtividade";

export const metadata = {
  title: `Modelos de sites | ${MARCA}`,
  description: "Explore modelos de websites por atividade e direção visual. Compare demonstrações reais antes de escolher.",
};

const FILTROS = [{ id: "novos", nome: "Novos" }, { id: "usados", nome: "Mais usados" }, ...GRUPOS.map((g) => ({ id: g.id, nome: g.nome }))];

export default async function Modelos({ searchParams }: { searchParams: Promise<{ tipo?: string; g?: string; estilo?: string }> }) {
  const params = await searchParams;
  const grupoDe = (tipo: string) => GRUPOS.find((g) => g.tipos.includes(tipo))?.id;
  const inicial = FILTROS.some((f) => f.id === params.g) ? params.g! : (params.tipo && grupoDe(params.tipo)) || "todos";
  const estiloInicial = ESTILOS.some((e) => e.id === params.estilo) ? params.estilo! : "todos";
  const totalModelos = NEGOCIOS.length * ESTILOS.length;

  const cartoes = NEGOCIOS.flatMap((negocio) => ESTILOS.map((estilo) => {
    const novo = NOVOS.includes(negocio.id);
    const grupos = [grupoDe(negocio.id), novo ? "novos" : "", MAIS_USADOS.includes(negocio.id) ? "usados" : ""].filter(Boolean).join(" ");
    const pesquisa = `${negocio.nome} ${BOM_PARA[negocio.id] ?? negocio.nome} ${estilo.nome} ${estilo.desc}`;
    const href = `/modelo/${negocio.id}?estilo=${estilo.id}`;

    return (
      <Link
        key={`${negocio.id}-${estilo.id}`}
        href={href}
        className="cart-neg"
        data-grupos={grupos}
        data-estilo={estilo.id}
        data-busca={pesquisa.toLocaleLowerCase("pt-PT")}
        aria-label={`Ver modelo ${estilo.nome} para ${negocio.nome}`}
      >
        <div className="cart-img">
          <div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização</span></div>
          <div className="cart-preview"><Miniatura tipoId={negocio.id} estilo={estilo.id} /></div>
          {novo && <i className="cart-novo">Novo setor</i>}
        </div>
        <div className="cart-info">
          <div className="cart-meta"><span>{negocio.nome}</span><span>{estilo.nome}</span></div>
          <strong>{negocio.nome} <em className="cart-tag">{estilo.nome}</em></strong>
          <small className="cart-para">Bom para: {BOM_PARA[negocio.id] ?? negocio.nome}</small>
          <span className="cart-estilos">{estilo.desc}</span>
          <span className="cart-cta">Explorar este modelo <b aria-hidden="true">→</b></span>
        </div>
      </Link>
    );
  }));

  return (
    <>
      <Topo escuro />
      <main>
        <GaleriaFiltro
          titulo="Um design à altura do seu negócio."
          sub={`${totalModelos} combinações de modelos: ${NEGOCIOS.length} atividades profissionais × ${ESTILOS.length} direções visuais. Explore, filtre e abra cada demonstração completa.`}
          tipos={FILTROS}
          estilos={ESTILOS.map(({ id, nome }) => ({ id, nome }))}
          inicial={inicial}
          estiloInicial={estiloInicial}
        >
          {cartoes}
        </GaleriaFiltro>
        <EstilosPorAtividade tipos={NEGOCIOS.map(({ id, nome }) => ({ id, nome }))} estilos={ESTILOS} />
      </main>
      <Rodape />
    </>
  );
}
