import Link from "next/link";
import { NEGOCIOS } from "@/lib/negocios";
import { PRECO } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import Ico from "@/components/Icones";

const beneficios: [string, string, string][] = [
  ["raio", "Online em minutos", "Escolhe o modelo, preenche os dados e o site fica publicado no momento."],
  ["telemovel", "Perfeito no telemóvel", "A maioria dos clientes procura no telemóvel. O seu site está pronto para isso."],
  ["telefone", "Ligar e WhatsApp num toque", "Os clientes contactam-no diretamente, sem formulários nem demoras."],
  ["instagram", "As suas redes sociais", "Instagram, Facebook e TikTok ligados ao site, à vista de todos."],
  ["foto", "Fotografias de qualidade", "Cada modelo vem com imagens profissionais do seu tipo de negócio."],
  ["escudo", "Alojamento incluído", "Não precisa de instalar, configurar nem pagar a mais por alojamento."],
];
const passos: [string, string][] = [
  ["Escolha o seu negócio", "Veja o site de exemplo do seu setor, completo e a funcionar."],
  ["Preencha os seus dados", "Nome, telefone, cidade e serviços. Leva cerca de dois minutos."],
  ["O seu site fica online", "Recebe o endereço de imediato e já pode mostrá-lo aos seus clientes."],
];
const incluido = ["Site feito à medida do seu tipo de negócio", "Perfeito no telemóvel, no tablet e no computador", "Botões para ligar e enviar WhatsApp", "Ligação ao seu Instagram, Facebook e TikTok", "Fotografias profissionais e ícones", "Alojamento e endereço na internet incluídos"];
const perguntas: [string, string][] = [
  ["Preciso de saber de informática?", "Não. Só preenche os dados do seu negócio. O site é criado e publicado sem instalar nada."],
  ["Quanto tempo demora?", "Poucos minutos. Assim que concluir a compra, o site fica online."],
  ["E se quiser mudar alguma coisa?", "Diga-nos o que pretende alterar e tratamos disso por si."],
  ["Posso ver antes de comprar?", "Sim. Vê o site com os seus dados antes de finalizar."],
];

export default function Home() {
  return (
    <>
      <Topo />
      <main>
        <section className="hero">
          <div className="wrap hero-in">
            <div className="hero-texto">
              <h1>O seu negócio merece ser encontrado na internet.</h1>
              <p className="lead">Crie o site da sua oficina, lavandaria, obra ou pintura em minutos. Sem programar, sem designers, sem complicações.</p>
              <div className="linha">
                <Link href="#modelos" className="btn btn-grande">Ver modelos</Link>
                <Link href="#como" className="btn btn-sec btn-grande">Como funciona</Link>
              </div>
              <p className="nota">Site completo por {PRECO} €. Veja o resultado antes de comprar.</p>
            </div>
            <div className="palco">
              <div className="janela">
                <div className="janela-barra"><i /><i /><i /><span>o-seu-negocio.pt</span></div>
                <Miniatura tipoId="mecanico" />
              </div>
              <div className="telemovel"><Miniatura tipoId="lavandaria" tela="telemovel" /></div>
            </div>
          </div>
        </section>

        <section className="faixa">
          <div className="wrap faixa-in">
            <span><Ico n="raio" size={20} />Online em minutos</span>
            <span><Ico n="telemovel" size={20} />Feito para o telemóvel</span>
            <span><Ico n="escudo" size={20} />Sem instalar nada</span>
          </div>
        </section>

        <section id="modelos" className="sec">
          <div className="wrap">
            <h2>Escolha o seu tipo de negócio</h2>
            <p className="sub">Cada modelo já vem com fotografias, textos e serviços pensados para o seu setor.</p>
            <div className="cartoes">
              {NEGOCIOS.map((n) => (
                <Link key={n.id} href={`/modelo/${n.id}`} className="cart-neg">
                  <Miniatura tipoId={n.id} />
                  <div className="cart-info"><strong>{n.nome}</strong><span>Ver exemplo completo</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="sec sec-alt">
          <div className="wrap">
            <h2>Tudo o que o seu negócio precisa</h2>
            <p className="sub">Um site profissional sem a dor de cabeça de o construir.</p>
            <div className="bento">
              {beneficios.map(([ic, t, d]) => (
                <div key={t} className="b-card"><span className="b-ic"><Ico n={ic} size={26} /></span><h3>{t}</h3><p>{d}</p></div>
              ))}
            </div>
          </div>
        </section>

        <section id="como" className="sec">
          <div className="wrap">
            <h2>Como funciona</h2>
            <ol className="passos">
              {passos.map(([t, d], i) => (<li key={t}><span className="passo-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>))}
            </ol>
          </div>
        </section>

        <section className="sec sec-alt">
          <div className="wrap duas">
            <div>
              <h2>Incluído no seu site</h2>
              <ul className="check">{incluido.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
            <div className="preco">
              <p className="preco-v">{PRECO} €</p>
              <p>Site completo, pronto a usar.</p>
              <Link href="#modelos" className="btn btn-grande">Escolher o meu modelo</Link>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap estreito">
            <h2>Perguntas frequentes</h2>
            {perguntas.map(([q, a]) => (<details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>))}
          </div>
        </section>

        <section className="banda">
          <div className="wrap banda-in">
            <h2>Pronto para pôr o seu negócio online?</h2>
            <Link href="#modelos" className="btn btn-grande">Ver modelos</Link>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
