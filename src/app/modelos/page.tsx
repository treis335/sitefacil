import Link from "next/link";
import { NEGOCIOS, ESTILOS, GRUPOS, NOVOS, MAIS_USADOS, BOM_PARA, nEstilosTxt } from "@/lib/negocios";
import { MARCA } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import GaleriaFiltro from "@/components/GaleriaFiltro";
import EstilosPorAtividade from "@/components/EstilosPorAtividade";

export const metadata = { title: `Modelos de sites | ${MARCA}`, description: "Veja os modelos de sites para oficinas, restaurantes, cabeleireiros, obras e mais." };

const FILTROS = [{ id: "novos", nome: "Novos" }, { id: "usados", nome: "Mais usados" }, ...GRUPOS.map((g) => ({ id: g.id, nome: g.nome }))];

export default async function Modelos({ searchParams }: { searchParams: Promise<{ tipo?: string; g?: string }> }) {
  const params = await searchParams;
  const grupoDe = (tipo: string) => GRUPOS.find((g) => g.tipos.includes(tipo))?.id;
  const inicial = FILTROS.some((f) => f.id === params.g) ? params.g! : (params.tipo && grupoDe(params.tipo)) || "todos";
  return (
    <>
      <Topo escuro />
      <main>
        <GaleriaFiltro titulo="Escolha o modelo do seu negócio" sub={`${NEGOCIOS.length} atividades e ${nEstilosTxt} estilos por atividade. Escolha o seu setor, compare o design e veja a demonstração completa antes de decidir.`} tipos={FILTROS} inicial={inicial}>
          {NEGOCIOS.map((n, i) => {
            const e = ESTILOS[i % ESTILOS.length];
            const novo = NOVOS.includes(n.id);
            const grupos = [grupoDe(n.id), novo ? "novos" : "", MAIS_USADOS.includes(n.id) ? "usados" : ""].filter(Boolean).join(" ");
            return (
              <Link key={n.id} href={`/modelo/${n.id}?estilo=${e.id}`} className="cart-neg" data-grupos={grupos} data-busca={`${n.nome} ${BOM_PARA[n.id] ?? n.nome}`.toLocaleLowerCase("pt-PT")} aria-label={`Ver demonstrações de ${n.nome}. ${nEstilosTxt} estilos disponíveis.`}>
                <div className="cart-img">
                  <div className="cart-browser-bar" aria-hidden="true"><i /><i /><i /><span>Pré-visualização</span></div>
                  <div className="cart-preview"><Miniatura tipoId={n.id} estilo={e.id} /></div>
                  {novo && <i className="cart-novo">Novo</i>}
                </div>
                <div className="cart-info">
                  <strong>{n.nome} <em className="cart-tag">{e.nome}</em></strong>
                  <small className="cart-para">Bom para: {BOM_PARA[n.id] ?? n.nome}</small>
                  <span className="cart-estilos">{nEstilosTxt} estilos disponíveis</span>
                  <span className="cart-cta">Ver demonstrações <b aria-hidden="true">→</b></span>
                </div>
              </Link>
            );
          })}
        </GaleriaFiltro>
        <EstilosPorAtividade tipos={NEGOCIOS.map(({ id, nome }) => ({ id, nome }))} estilos={ESTILOS} />
      </main>
      <Rodape />
    </>
  );
}
