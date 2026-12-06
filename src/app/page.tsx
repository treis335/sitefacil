import Link from "next/link";
import { NEGOCIOS } from "@/lib/negocios";
import { PRECO, RENOVACAO } from "@/lib/config";
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Miniatura from "@/components/Miniatura";
import Revelar from "@/components/Revelar";
import Ico from "@/components/Icones";

const passos = [
  ["Escolha o negócio e o estilo", "Veja o site de exemplo completo e escolha entre três estilos visuais."],
  ["Preencha os dados", "Nome, telefone, cidade e serviços. Demora cerca de dois minutos."],
  ["Está online", "Recebe o endereço de imediato e já pode mostrá-lo aos seus clientes."],
];
const bento = [
  ["telefone", "Chamadas e WhatsApp", "Botões grandes para os clientes ligarem ou enviarem mensagem com um toque."],
  ["pin", "Mapa e horário", "A morada abre direto no mapa e o horário está sempre à vista."],
  ["instagram", "Redes sociais", "Instagram, Facebook e TikTok ligados ao site."],
  ["visto", "Perfeito no telemóvel", "Pensado primeiro para o ecrã que os seus clientes mais usam."],
];
const perguntas = [
  ["Preciso de saber de informática?", "Não. Só preenche os dados do seu negócio. O site é criado e publicado por si, sem instalar nada."],
  ["Quanto tempo demora?", "Poucos minutos. Assim que concluir a compra, o site fica online."],
  ["E depois do primeiro ano?", `Os ${PRECO} € incluem o primeiro ano de alojamento. A partir do segundo ano, a renovação custa ${RENOVACAO} € por ano. Se não quiser renovar, o site deixa de estar publicado.`],
  ["Posso escolher o aspeto do site?", "Sim. Cada modelo tem três estilos: moderno, elegante e ousado."],
  ["E se quiser mudar alguma coisa?", "Diga-nos o que pretende alterar e tratamos disso por si."],
  ["Posso ver antes de comprar?", "Sim. Vê o site com os seus dados antes de finalizar."],
];

export default function Home() {
  return (
    <>
      <Topo escuro />
      <main>
        <section className="l-hero">
          <span className="l-glow l-g1" /><span className="l-glow l-g2" /><span className="l-glow l-g3" />
          <div className="wrap l-hero-in">
            <div className="l-hero-txt">
              <span className="l-pill"><i />Para negócios locais</span>
              <h1>O site do seu negócio. <em>Online em minutos.</em></h1>
              <p>Oficina, restaurante, cabeleireiro, obras ou limpezas. Escolha um modelo, preencha os dados e o seu site fica pronto no telemóvel e no computador.</p>
              <div className="linha">
                <Link href="/modelos" className="btn btn-grande">Ver modelos</Link>
                <Link href="#como" className="btn btn-grande btn-vidro">Como funciona</Link>
              </div>
              <ul className="l-provas"><li><Ico n="visto" size={18} />Sem programar</li><li><Ico n="visto" size={18} />{PRECO} € com 1.º ano incluído</li><li><Ico n="visto" size={18} />Alojamento incluído</li></ul>
            </div>
            <div className="l-pilha" aria-hidden>
              <div className="l-win l-w3"><div className="l-barra"><i /><i /><i /><span>oficina-luis.pt</span></div><Miniatura tipoId="mecanico" estilo="moderno" /></div>
              <span className="l-flut l-f1"><Ico n="visto" size={16} />Site publicado</span>
              <span className="l-flut l-f2"><Ico n="whatsapp" size={16} />Novo contacto</span>
            </div>
          </div>
        </section>

        <section className="sec">
          <div className="wrap l-tipos">
            <Revelar>
              <span className="l-eyebrow">Modelos</span>
              <h2>Para o seu tipo de negócio</h2>
              <p className="sub">Cada negócio tem um modelo pensado para si, com serviços e textos já preparados.</p>
              <div className="l-chips">
                {NEGOCIOS.map((n) => (<Link key={n.id} href={`/modelos?tipo=${n.id}`} className="l-chip"><Ico n={n.id} size={20} />{n.nome}</Link>))}
              </div>
              <Link href="/modelos" className="btn btn-grande">Ver todos os modelos</Link>
            </Revelar>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <Revelar><span className="l-eyebrow">Incluído</span><h2>Tudo o que um bom site precisa</h2></Revelar>
            <div className="l-bento">
              {bento.map(([ic, t, d], i) => (
                <Revelar key={t} atraso={(i % 3) * 80} className="l-bento-it">
                  <div className="l-tile"><span className="l-tile-ic"><Ico n={ic} size={26} /></span><h3>{t}</h3><p>{d}</p></div>
                </Revelar>
              ))}
            </div>
          </div>
        </section>

        <section id="como" className="sec sec-alt">
          <div className="wrap">
            <Revelar><span className="l-eyebrow">Passo a passo</span><h2>Como funciona</h2></Revelar>
            <ol className="l-passos">
              {passos.map(([t, d], i) => (
                <li key={t}><Revelar atraso={i * 100}><span className="l-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></Revelar></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sec">
          <div className="wrap">
            <Revelar>
              <div className="l-preco">
                <span className="l-glow l-g1" />
                <div>
                  <span className="l-eyebrow">Preço simples</span>
                  <h2>Um site completo, sem surpresas.</h2>
                  <p>Pague {PRECO} € e fique com o site online, com alojamento e endereço incluídos durante o 1.º ano. A partir do 2.º ano, a renovação custa {RENOVACAO} € por ano.</p>
                  <Link href="/modelos" className="btn btn-grande">Escolher o meu modelo</Link>
                </div>
                <div className="l-valor"><b>{PRECO} €</b><span>1.º ano incluído</span></div>
              </div>
            </Revelar>
          </div>
        </section>

        <section className="sec sec-alt">
          <div className="wrap estreito">
            <Revelar><h2>Perguntas frequentes</h2></Revelar>
            {perguntas.map(([q, a]) => (<details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>))}
          </div>
        </section>
        <section className="sec">
          <div className="wrap">
            <Revelar>
              <div className="parc-faixa">
                <div>
                  <h2>Conhece negócios que ainda não têm site?</h2>
                  <p>Torne-se parceiro e receba uma comissão por cada venda concluída através do seu link. Adesão gratuita.</p>
                </div>
                <Link href="/parceiros" className="btn btn-grande">Saber mais</Link>
              </div>
            </Revelar>
          </div>
        </section>
      </main>
      <Rodape />
    </>
  );
}
