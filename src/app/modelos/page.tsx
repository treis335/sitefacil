import Link from "next/link";
import { NEGOCIOS, ESTILOS } from "@/lib/negocios";
import { MARCA } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import GaleriaFiltro from "@/components/GaleriaFiltro";

export const metadata = { title: `Modelos de sites | ${MARCA}`, description: "Veja os modelos de sites para oficinas, restaurantes, cabeleireiros, obras e mais." };

export default function Modelos({ searchParams }: { searchParams: { tipo?: string } }) {
  const inicial = NEGOCIOS.some((n) => n.id === searchParams.tipo) ? searchParams.tipo! : "todos";
  return (
    <>
      <Topo />
      <main>
        <section className="sec mod-topo">
          <div className="wrap">
            <h1 className="mod-h1">Escolha o modelo do seu negócio</h1>
            <p className="sub">Abra um exemplo completo e escolha entre três estilos: moderno, elegante e ousado.</p>
            <GaleriaFiltro tipos={NEGOCIOS.map((n) => ({ id: n.id, nome: n.nome }))} inicial={inicial}>
              {NEGOCIOS.map((n, i) => {
                const e = ESTILOS[i % 3].id;
                return (
                  <Link key={n.id} href={`/modelo/${n.id}?estilo=${e}`} className="cart-neg" data-tipo={n.id}>
                    <Miniatura tipoId={n.id} estilo={e} />
                    <div className="cart-info"><strong>{n.nome}</strong><span>Ver exemplo completo →</span></div>
                  </Link>
                );
              })}
            </GaleriaFiltro>
          </div>
        </section>
        <section className="sec l-escuro">
          <div className="wrap">
            <h2>O mesmo negócio, três estilos</h2>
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
