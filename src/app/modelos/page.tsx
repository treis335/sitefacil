import Link from "next/link";
import {
  NEGOCIOS,
  ESTILOS_RECOMENDADOS,
  MODELOS_RECOMENDADOS,
  GRUPOS,
  NOVOS,
  MAIS_USADOS,
  BOM_PARA,
  getModeloDestaque,
} from "@/lib/negocios";
import { MARCA } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import GaleriaFiltro from "@/components/GaleriaFiltro";
import EstilosPorAtividade from "@/components/EstilosPorAtividade";

export const metadata = {
  title: `Modelos de sites | ${MARCA}`,
  description: "Escolha entre modelos selecionados para a sua atividade, com demonstrações completas e estilos cuidadosamente curados.",
};

const FILTROS = [{ id: "novos", nome: "Novos" }, { id: "usados", nome: "Mais usados" }, ...GRUPOS.map((g) => ({ id: g.id, nome: g.nome }))];

export default async function Modelos({ searchParams }: { searchParams: Promise<{ tipo?: string; g?: string; estilo?: string }> }) {
  const params = await searchParams;
  const grupoDe = (tipo: string) => GRUPOS.find((g) => g.tipos.includes(tipo))?.id;
  const inicial = FILTROS.some((f) => f.id === params.g) ? params.g! : (params.tipo && grupoDe(params.tipo)) || "todos";
  const estiloInicial = ESTILOS_RECOMENDADOS.some((e) => e.id === params.estilo) ? params.estilo! : "todos";
  const totalModelos = NEGOCIOS.reduce(
    (total, negocio) => total + (MODELOS_RECOMENDADOS[negocio.id]?.length ?? 0),
    0,
  );

  const cartoes = NEGOCIOS.flatMap((negocio) => {
    const estilosDoNegocio = ESTILOS_RECOMENDADOS.filter((estilo) =>
      MODELOS_RECOMENDADOS[negocio.id]?.includes(estilo.id),
    );
    return estilosDoNegocio.map((estilo) => {
      const novo = NOVOS.includes(negocio.id);
      const modelo = getModeloDestaque(negocio.id, estilo.id);
      const nomeModelo = modelo?.nome ?? `${negocio.nome} ${estilo.nome}`;
      const descricaoModelo = modelo?.descricao ?? estilo.desc;
      const grupos = [grupoDe(negocio.id), novo ? "novos" : "", MAIS_USADOS.includes(negocio.id) ? "usados" : ""].filter(Boolean).join(" ");
      const pesquisa = `${negocio.nome} ${BOM_PARA[negocio.id] ?? negocio.nome} ${nomeModelo} ${estilo.nome} ${descricaoModelo}`;
      const href = `/modelo/${negocio.id}?estilo=${estilo.id}`;

      return (
        <Link
          key={`${negocio.id}-${estilo.id}`}
          href={href}
          className="cart-neg"
          data-grupos={grupos}
          data-estilo={estilo.id}
          data-busca={pesquisa.toLocaleLowerCase("pt-PT")}
          aria-label={`Ver modelo ${nomeModelo} para ${negocio.nome}`}
        >
          <div className="cart-img">
            <div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização</span></div>
            <div className="cart-preview"><Miniatura tipoId={negocio.id} estilo={estilo.id} /></div>
            {novo && <i className="cart-novo">Novo setor</i>}
          </div>
          <div className="cart-info">
            <div className="cart-meta"><span>{negocio.nome}</span><span>{modelo ? "Novo modelo" : estilo.nome}</span></div>
            <strong>{nomeModelo} <em className="cart-tag">{modelo ? "Novo" : estilo.nome}</em></strong>
            <small className="cart-para">Bom para: {BOM_PARA[negocio.id] ?? negocio.nome}</small>
            <span className="cart-estilos">{descricaoModelo}</span>
            <span className="cart-cta">Explorar este modelo <b aria-hidden="true">→</b></span>
          </div>
        </Link>
      );
    });
  });

  return (
    <>
      <Topo escuro />
      <main>
        <GaleriaFiltro
          titulo="Um design à altura do seu negócio."
          sub={`${totalModelos} opções selecionadas para ${NEGOCIOS.length} atividades profissionais. Três propostas visuais por setor, escolhidas para valorizar cada tipo de negócio.`}
          tipos={FILTROS}
          estilos={ESTILOS_RECOMENDADOS.map(({ id, nome }) => ({ id, nome }))}
          inicial={inicial}
          estiloInicial={estiloInicial}
        >
          {cartoes}
        </GaleriaFiltro>
        <EstilosPorAtividade
          tipos={NEGOCIOS.map(({ id, nome }) => ({ id, nome }))}
          estilos={ESTILOS_RECOMENDADOS}
          modelosPorAtividade={MODELOS_RECOMENDADOS}
        />
      </main>
      <Rodape />
    </>
  );
}
