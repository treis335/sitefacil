import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import ParceiroForm from "@/components/ParceiroForm";
import { MARCA } from "@/lib/config";

export const metadata = { title: `Programa de parceiros | ${MARCA}` };

const passos: [string, string][] = [
  ["Inscreva-se grátis", "Deixe o seu contacto. Sem custos e sem compromisso."],
  ["Receba o seu link pessoal", "Cada parceiro tem um link próprio para partilhar."],
  ["Partilhe com quem precisa", "Amigos, clientes, grupos e redes sociais."],
  ["Receba por cada venda concluída", "Quando alguém compra um site pelo seu link, recebe uma comissão."],
];
const regras = [
  "Adesão gratuita e sem mensalidades",
  "Sem obrigação de vender nem de recrutar",
  "Comissão apenas por vendas concluídas de sites",
  "Um único nível de comissões, simples de perceber",
];

export default function Parceiros() {
  return (
    <>
      <Topo />
      <main>
        <section className="hero">
          <div className="wrap estreito">
            <h1>Recomende sites. Receba por cada venda.</h1>
            <p className="lead">Conhece negócios que ainda não têm site? Com o programa de parceiros, partilha o seu link e recebe uma comissão quando alguém compra. Nós criamos e tratamos do site.</p>
            <p className="nota">Programa em preparação. Deixe o seu contacto e avisamos quando abrir.</p>
          </div>
        </section>
        <section className="sec">
          <div className="wrap">
            <h2>Como vai funcionar</h2>
            <ol className="passos passos-4">{passos.map(([t, d], i) => (<li key={t}><span className="passo-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>))}</ol>
          </div>
        </section>
        <section className="sec sec-alt">
          <div className="wrap duas">
            <div>
              <h2>Regras simples</h2>
              <ul className="check">{regras.map((r) => <li key={r}>{r}</li>)}</ul>
              <p className="nota">As comissões dependem das vendas efetivamente concluídas e não são um rendimento garantido. Valor, prazos de pagamento e condições ficam definidos nos termos do programa antes da abertura.</p>
            </div>
            <div className="parc-form"><h2>Quero ser parceiro</h2><ParceiroForm /></div>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
