import PageHero from "@/components/PageHero";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import EstilosPorAtividade from "@/components/EstilosPorAtividade";
import { NEGOCIOS, ESTILOS_RECOMENDADOS, MODELOS_RECOMENDADOS } from "@/lib/negocios";
import { MARCA } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Modelos de sites | ${MARCA}`,
  description: "Explore vários negócios e compare os estilos visuais criados para cada atividade.",
};

export default function Modelos() {
  const totalAtividades = NEGOCIOS.length;
  const totalOpcoes = NEGOCIOS.reduce((total, negocio) => total + (MODELOS_RECOMENDADOS[negocio.id]?.length ?? 0), 0);
  const modelosVariaveis = Object.fromEntries(NEGOCIOS.map((negocio) => {
    const disponiveis = MODELOS_RECOMENDADOS[negocio.id] ?? [];
    const escolhido = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    return [negocio.id, escolhido ? [escolhido] : []];
  }));

  return (
    <>
      <Topo escuro />
      <main>
        <PageHero titulo="Um design à altura do seu negócio." sub={`Explore ${totalAtividades} negócios e ${totalOpcoes} propostas visuais. Uma proposta de cada negócio, com estilos que variam entre visitas.`} />
        <EstilosPorAtividade
          tipos={NEGOCIOS.map(({ id, nome, servicos }) => ({ id, nome, termos: servicos }))}
          estilos={ESTILOS_RECOMENDADOS}
          modelosPorAtividade={modelosVariaveis}
        />
      </main>
      <Rodape />
    </>
  );
}
