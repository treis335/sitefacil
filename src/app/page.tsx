import Link from "next/link";
import { NEGOCIOS } from "@/lib/negocios";
import { MARCA, PRECO } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";

const passos = [
  ["Escolha o seu negócio", "Veja o site de exemplo do seu tipo de negócio, completo e a funcionar."],
  ["Preencha os seus dados", "Nome, telefone, cidade e serviços. Demora cerca de dois minutos."],
  ["O seu site fica online", "Recebe o endereço de imediato e já pode mostrá-lo aos seus clientes."],
];
const incluido = [
  "Site feito à medida do seu tipo de negócio",
  "Perfeito no telemóvel, no tablet e no computador",
  "Botões para ligar e enviar WhatsApp",
  "Ligação ao seu Instagram, Facebook e TikTok",
  "Alojamento e endereço na internet incluídos",
];
const perguntas = [
  ["Preciso de saber de informática?", "Não. Só preenche os dados do seu negócio. O site é criado e publicado por si, sem instalar nada."],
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
              <p className="nota">Site completo por {PRECO} €.</p>
            </div>
            <div className="janela">
              <div className="janela-barra"><i /><i /><i /><span>o-seu-negocio.pt</span></div>
              <Miniatura tipoId="mecanico" />
            </div>
          </div>
        </section>

        <section id="modelos" className="sec">
          <div className="wrap">
            <h2>Escolha o seu tipo de negócio</h2>
            <p className="sub">Cada modelo já vem com textos e serviços pensados para o seu setor.</p>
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

        <section id="como" className="sec sec-alt">
          <div className="wrap">
            <h2>Como funciona</h2>
            <ol className="passos">
              {passos.map(([t, d], i) => (
                <li key={t}><span className="passo-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sec">
          <div className="wrap duas">
            <div>
              <h2>Tudo o que precisa para ser encontrado</h2>
              <ul className="check">{incluido.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
            <div className="preco">
              <p className="preco-v">{PRECO} €</p>
              <p>Site completo, pronto a usar.</p>
              <Link href="#modelos" className="btn btn-grande">Escolher o meu modelo</Link>
            </div>
          </div>
        </section>

        <section className="sec sec-alt">
          <div className="wrap estreito">
            <h2>Perguntas frequentes</h2>
            {perguntas.map(([q, a]) => (
              <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
