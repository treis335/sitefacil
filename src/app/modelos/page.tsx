import Link from "next/link";
import { NEGOCIOS, ESTILOS, GRUPOS, NOVOS, MAIS_USADOS, BOM_PARA, nEstilosTxt } from "@/lib/negocios";
import { MARCA } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import GaleriaFiltro from "@/components/GaleriaFiltro";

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
                  <Miniatura tipoId={n.id} estilo={e.id} />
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
        <section className="sec l-escuro">
          <div className="wrap">
            <h2>O mesmo negócio, {nEstilosTxt} estilos</h2>
            <p className="sub">Escolha o aspeto que mais combina com a sua marca. Pode ver cada um antes de comprar.</p>
            <div className="l-estilos">
              {ESTILOS.map((e) => (
                <Link key={e.id} href={`/modelo/restaurante?estilo=${e.id}`} className="l-estilo">
                  <Miniatura tipoId="restaurante" estilo={e.id} />
                  <div><strong>{e.nome}</strong><span>{e.desc}</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
