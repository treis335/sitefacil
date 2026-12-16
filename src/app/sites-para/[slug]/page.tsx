import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NICHOS, getNicho } from "@/lib/nichos";
import { getTipo } from "@/lib/negocios";
import { MARCA, PRECO, PRECO_FUNDADOR, LIMITE_FUNDADORES, RENOVACAO } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Revelar from "@/components/Revelar";
import Ico from "@/components/Icones";
import Miniatura from "@/components/Miniatura";
import BarraCta from "@/components/BarraCta";

export const generateStaticParams = () => NICHOS.map((n) => ({ slug: n.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const n = getNicho(slug);
  if (!n) return {};
  const titulo = `Site para ${n.plural} | ${MARCA}`;
  const descricao = `Crie um site para ${n.plural} em minutos. Oferta de fundador limitada aos primeiros ${LIMITE_FUNDADORES} clientes pagos. Preço regular ${PRECO} €. Renovação ${RENOVACAO} €/ano.`;
  return { title: titulo, description: descricao, openGraph: { title: titulo, description: descricao } };
}

export default async function SitesPara({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = getNicho(slug);
  if (!n) notFound();
  const t = getTipo(n.tipo)!;
  const faq: [string, string][] = [
    ...n.faq,
    ["Quanto custa?", `A oferta fundador é ${PRECO_FUNDADOR} € para os primeiros ${LIMITE_FUNDADORES} clientes pagos. Depois, o preço regular do primeiro ano é ${PRECO} €. A renovação anual custa ${RENOVACAO} €, num pagamento único.`],
    ["Posso ver o site antes de comprar?", "Sim. Vê o modelo e o site com os seus dados antes de finalizar a compra."],
  ];
  return (
    <>
      <Topo escuro />
      <main>
        <section className="f-hero">
          <span className="f-glow f-g1" /><span className="f-glow f-g2" />
          <div className="wrap f-hero-in">
            <div className="f-copy">
              <span className="f-pill"><i />Para {n.plural}</span>
              <h1>Site para {n.plural}, pronto em minutos.</h1>
              <p>{n.intro}</p>
              <div className="f-cta">
                <Link href={`/modelo/${t.id}?estilo=${n.estilo}`} className="btn btn-grande">Ver o modelo</Link>
                <Link href={`/comprar/${t.id}`} className="f-link">Criar o meu site</Link>
              </div>
              <ul className="f-trust">
                <li><Ico n="visto" size={18} />Veja o site antes de comprar</li>
                <li><Ico n="visto" size={18} />Oferta fundador limitada aos primeiros {LIMITE_FUNDADORES} clientes pagos</li>
              </ul>
            </div>
            <div className="f-demo" aria-hidden>
              <div className="f-janela">
                <div className="f-barra"><i /><i /><i /><span>o-seu-negocio.pt</span></div>
                <div className="f-slides"><div className="f-slide f-slide-st"><Miniatura tipoId={t.id} estilo={n.estilo} /></div></div>
              </div>
            </div>
          </div>
        </section>

        <section className="f-sec">
          <div className="wrap">
            <Revelar><h2 className="f-h2">O que o seu site mostra aos clientes</h2></Revelar>
            <div className="f-valor">
              {n.pontos.map(([titulo, d], i) => (<Revelar key={titulo} atraso={i * 90}><div className="f-card"><span className="f-ic"><Ico n={t.id} size={26} /></span><h3>{titulo}</h3><p>{d}</p></div></Revelar>))}
            </div>
          </div>
        </section>

        <section className="f-sec f-alt">
          <div className="wrap estreito">
            <Revelar><h2 className="f-h2">Perguntas frequentes</h2></Revelar>
            {faq.map(([q, a]) => (<details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>))}
          </div>
        </section>

        <section className="f-fim">
          <span className="f-glow f-g1" />
          <div className="wrap f-fim-in">
            <h2>Pronto para pôr o seu negócio online?</h2>
            <p>Escolha o estilo, veja o resultado e publique quando estiver tudo certo.</p>
            <Link href={`/comprar/${t.id}`} className="btn btn-grande">Criar o meu site</Link>
            <Link href="/modelos" className="f-link">Ver modelos para outros negócios</Link>
          </div>
        </section>
      </main>
      <Rodape />
      <BarraCta texto="Criar o meu site · consultar preço" />
    </>
  );
}
