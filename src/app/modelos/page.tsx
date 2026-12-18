import PageHero from "@/components/PageHero";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import EstilosPorAtividade from "@/components/EstilosPorAtividade";
import { NEGOCIOS, ESTILOS_RECOMENDADOS, MODELOS_RECOMENDADOS } from "@/lib/negocios";
import { MARCA } from "@/lib/config";

export const metadata = {
  title: `Modelos de sites | ${MARCA}`,
  description: "Escolha a atividade do seu negócio e compare três direções visuais criadas para o seu setor.",
};

export default async function Modelos({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const params = await searchParams;
  const tipoInicial = NEGOCIOS.some((negocio) => negocio.id === params.tipo) ? params.tipo! : NEGOCIOS[0]?.id;
  const totalAtividades = NEGOCIOS.length;
  const totalOpcoes = NEGOCIOS.reduce(
    (total, negocio) => total + (MODELOS_RECOMENDADOS[negocio.id]?.length ?? 0),
    0,
  );

  return (
    <>
      <Topo escuro />
      <main>
        <PageHero
          titulo="Um design à altura do seu negócio."
          sub={`Explore ${totalAtividades} atividades profissionais. Escolha primeiro o seu setor e compare depois ${totalOpcoes / totalAtividades} estilos visuais, sem cartões repetidos.`}
        />
        <EstilosPorAtividade
          tipos={NEGOCIOS.map(({ id, nome, servicos }) => ({ id, nome, termos: servicos }))}
          estilos={ESTILOS_RECOMENDADOS}
          modelosPorAtividade={MODELOS_RECOMENDADOS}
          tipoInicial={tipoInicial}
        />
      </main>
      <Rodape />
    </>
  );
}
