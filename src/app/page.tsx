import Link from "next/link";
import { cache } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import SiteView from "@/components/SiteView";
import { db } from "@/lib/db";
import { redeUrl } from "@/lib/redes";
import { DIAS_TOLERANCIA, MARCA, PRECO, PRECO_FUNDADOR, LIMITE_FUNDADORES, DOMINIO_INCLUIDO_ATE, RENOVACAO, ROOT_DOMAIN, SITE_URL } from "@/lib/config";
import { vagasFundadorDisponiveis } from "@/lib/precos";
import { NEGOCIOS, ESTILOS, nEstilosTxt, getTipo } from "@/lib/negocios";

const PRINCIPAIS = ["mecanico", "cabeleireiro", "restaurante", "construcao", "lavandaria", "pintor", "barbearia", "estetica", "limpezas"];
import Topo from "@/components/Topo";
import Rodape from "@/components/Rodape";
import Revelar from "@/components/Revelar";
import Ico from "@/components/Icones";
import HeroDemo from "@/components/HeroDemo";
import BarraCta from "@/components/BarraCta";
import Showcase from "@/components/Showcase";

const ROT = ["do seu negócio", "da sua oficina", "do seu salão", "da sua lavandaria", "da sua obra"];

const valor: [string, string, string][] = [
  ["telefone", "Contacto num toque", "Botões para ligar ou enviar WhatsApp, sempre à vista, em qualquer ecrã."],
  ["pin", "Informação num só sítio", "Serviços, horário, morada e mapa organizados para quem o procura."],
  ["visto", "Uma imagem profissional", `Modelos com fotografias e ${nEstilosTxt} estilos, pensados para o seu setor.`],
];
const passos: [string, string][] = [
  ["Escolha o negócio", "Veja o exemplo completo do seu setor e escolha o estilo que mais gosta."],
  ["Preencha os dados", "Nome, telefone, cidade e serviços. Leva cerca de dois minutos."],
  ["Publique", "Confirme a compra e o site fica online no seu endereço."],
];
const incluido = ["Site feito para o seu tipo de negócio", "Perfeito no telemóvel e no computador", "Botões de chamada e WhatsApp", "Redes sociais, mapa e horário", "Alojamento, SSL e endereço SiteFácil incluídos"];
const perguntas: [string, string][] = [
  ["Preciso de saber de informática?", "Não. Só preenche os dados do seu negócio. O site é criado e publicado sem instalar nada."],
  ["Quanto tempo demora?", "Poucos minutos. Assim que concluir a compra, o site fica online."],
  ["E depois do primeiro ano?", `A renovação custa ${RENOVACAO} € por ano, num pagamento único. O valor fica bloqueado no contrato do seu site. Se não quiser renovar, o site deixa de estar publicado.`],
  ["Posso ver antes de comprar?", "Sim. Vê o site com os seus dados antes de finalizar a compra."],
  ["E se quiser mudar alguma coisa?", "Depois de publicado, pode entrar na sua conta e editar os textos, dados do negócio, serviços e fotografias diretamente no seu site."],
];

const dominioDoPedido = cache(async () => {
  const h = await headers();
  const raw = (h.get("host") ?? h.get("x-forwarded-host") ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const host = raw.replace(/:\d+$/, "").replace(/\.$/, "");
  if (!host) return null;

  let hostAplicacao = "";
  try {
    hostAplicacao = new URL(SITE_URL).hostname.toLowerCase();
  } catch {
    // Uma configuração inválida não deve impedir o reconhecimento do domínio raiz.
  }

  const raiz = ROOT_DOMAIN.trim().toLowerCase().replace(/^\.+|\.+$/g, "");
  if (
    host === hostAplicacao ||
    host === `www.${hostAplicacao}` ||
    host.endsWith(".vercel.app") ||
    (raiz && (host === raiz || host.endsWith(`.${raiz}`)))
  ) return null;

  const dominio = host.startsWith("www.") ? host.slice(4) : host;
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:pt|com)$/.test(dominio)
    ? dominio
    : null;
});

const obterSiteDominio = cache((dominio: string) => db.siteByDomain(dominio));

const alojamentoExpirado = cache(async (siteId: string) => {
  try {
    const renovacao = await db.renovaEmDe(siteId);
    return !!renovacao && Date.now() > new Date(renovacao).getTime() + DIAS_TOLERANCIA * 86400000;
  } catch (erro) {
    console.error("[dominio] não foi possível confirmar a renovação:", erro instanceof Error ? erro.message : "erro desconhecido");
    return false;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const dominio = await dominioDoPedido();
  if (!dominio) return {};

  const site = await obterSiteDominio(dominio);
  if (!site || await alojamentoExpirado(site.id)) {
    return { title: "Site indisponível", robots: { index: false } };
  }

  const tipo = getTipo(site.tipo)?.nome ?? "";
  const titulo = `${site.nome} | ${tipo} em ${site.cidade}`;
  const descricao = (site.descricao || `${site.nome}, ${tipo.toLowerCase()} em ${site.cidade}. Contacte-nos por telefone ou WhatsApp.`).slice(0, 160);

  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `https://${dominio}` },
    openGraph: { title: titulo, description: descricao, type: "website", locale: "pt_PT", url: `https://${dominio}` },
  };
}

export default async function Home() {
  const dominio = await dominioDoPedido();

  if (dominio) {
    const site = await obterSiteDominio(dominio);
    if (!site) notFound();

    if (await alojamentoExpirado(site.id)) {
      return (
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px 16px", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
          <div style={{ maxWidth: 440 }}>
            <h1 style={{ fontSize: 24, margin: "0 0 12px" }}>Este site está temporariamente indisponível</h1>
            <p style={{ margin: "0 0 12px", lineHeight: 1.5 }}>O alojamento deste site terminou. Se é o proprietário, entre na sua conta {MARCA} e renove para o voltar a pôr online.</p>
          </div>
        </main>
      );
    }

    const ld = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: site.nome,
      description: site.descricao || undefined,
      telephone: site.telefone,
      email: site.email || undefined,
      address: { "@type": "PostalAddress", streetAddress: site.morada || undefined, addressLocality: site.cidade, addressCountry: "PT" },
      sameAs: (["instagram", "facebook", "tiktok"] as const).map((rede) => redeUrl(rede, site[rede])).filter(Boolean),
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <SiteView data={site} />
      </>
    );
  }

  const vagasFundador = await vagasFundadorDisponiveis();

  return (
    <>
      <Topo />
      <main>
        <section className="f-hero">
          <span className="f-glow f-g1" /><span className="f-glow f-g2" />
          <div className="wrap f-hero-in">
            <div className="f-copy">
              <span className="f-pill"><i />Sites para negócios locais</span>
              <h1>O site <span className="f-rot"><span className="so-sr">do seu negócio</span>{ROT.map((t, i) => (<span key={t} aria-hidden style={{ animationDelay: `${i * 2.5}s` }}>{t}</span>))}</span> pronto em minutos.</h1>
              <p>Escolha um modelo para o seu tipo de negócio, preencha os dados e publique. Sem programar, sem designers e com alojamento incluído.</p>
              <div className="f-cta">
                <Link href="/modelos" className="btn btn-grande">Criar o meu site</Link>
                <a href="#como" className="f-link">Ver como funciona</a>
              </div>
              <ul className="f-trust">
                <li><Ico n="visto" size={18} />Veja o site antes de comprar</li>
                <li><Ico n="visto" size={18} />{vagasFundador === null ? "Preço a confirmar antes do pagamento" : vagasFundador > 0 ? PRECO_FUNDADOR + " € · restam " + vagasFundador + " vagas de fundador" : PRECO + " € · preço regular do primeiro ano"}</li>
              </ul>
            </div>
            <HeroDemo />
          </div>
          <div className="wrap f-escolha-w">
            <div className="f-escolha">
              <div><h2>Comece agora: qual é o seu negócio?</h2><p>Abra o exemplo do seu setor e veja como ficaria o seu site.</p></div>
              <div className="f-tipos">
                {PRINCIPAIS.map((id) => getTipo(id)!).map((n) => (<Link key={n.id} href={`/modelo/${n.id}`} className="f-tipo"><span><Ico n={n.id} size={22} /></span>{n.nome}</Link>))}
                <Link href="/modelos" className="f-tipo f-tipo-todos"><span>+</span>Ver todos ({NEGOCIOS.length})</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="f-sec f-show-sec">
          <div className="wrap"><Revelar><h2 className="f-h2">Modelos prontos para o seu setor</h2><p className="f-sub">Alguns exemplos. Escolha o seu e veja-o completo antes de comprar.</p></Revelar></div>
          <Showcase />
          <div className="wrap f-show-cta"><Link href="/modelos" className="btn btn-sec btn-grande">Ver todos os modelos</Link></div>
        </section>

        <section className="f-sec f-conf-sec" aria-labelledby="f-conf-title">
          <div className="wrap">
            <Revelar>
              <span className="f-eyebrow">Decida com confiança</span>
              <h2 id="f-conf-title" className="f-h2">Veja o que vai receber antes de comprar</h2>
              <p className="f-sub">Não tem de decidir às cegas. Explore exemplos reais, confirme como ficam no telemóvel e saiba o preço desde o início.</p>
            </Revelar>
            <div className="f-conf-grid">
              <Revelar>
                <article className="f-conf-card">
                  <span className="f-conf-icon"><Ico n="escudo" size={23} /></span>
                  <h3>Explore exemplos completos</h3>
                  <p>Veja modelos preparados para diferentes atividades e escolha o estilo que representa o seu negócio.</p>
                  <Link href="/modelos" className="f-conf-link">Explorar modelos <span aria-hidden>→</span></Link>
                </article>
              </Revelar>
              <Revelar atraso={90}>
                <article className="f-conf-card">
                  <span className="f-conf-icon"><Ico n="globo" size={23} /></span>
                  <h3>Confirme no telemóvel</h3>
                  <p>Os exemplos permitem perceber como a informação, as fotografias e os contactos aparecem em ecrãs diferentes.</p>
                  <Link href="/modelo/mecanico?estilo=moderno" className="f-conf-link">Ver uma demonstração <span aria-hidden>→</span></Link>
                </article>
              </Revelar>
              <Revelar atraso={180}>
                <article className="f-conf-card">
                  <span className="f-conf-icon"><Ico n="recibo" size={23} /></span>
                  <h3>Saiba o preço antecipadamente</h3>
                  <p>{vagasFundador === null ? "O preço e a disponibilidade da oferta serão confirmados pelo servidor antes de abrir o pagamento." : vagasFundador > 0 ? PRECO_FUNDADOR + " € para os primeiros " + LIMITE_FUNDADORES + " clientes pagos (" + vagasFundador + " vagas disponíveis). Depois, o preço regular do primeiro ano é " + PRECO + " €." : "A oferta de fundador já terminou. O preço regular do primeiro ano é " + PRECO + " €."} A renovação anual custa {RENOVACAO} €.</p>
                  <Link href="#preco" className="f-conf-link">Ver o que está incluído <span aria-hidden>→</span></Link>
                </article>
              </Revelar>
            </div>
          </div>
        </section>

        <section className="f-sec f-alt f-beneficios">
          <div className="wrap">
            <Revelar><h2 className="f-h2">Tudo o que os seus clientes procuram, num só endereço</h2><p className="f-sub">Uma página clara, feita para ser vista no telemóvel.</p></Revelar>
            <div className="f-bento">
              <Revelar><div className="f-b f-b1">
                <h3>Contacto num toque</h3><p>Botões para ligar ou enviar WhatsApp, sempre à vista, em qualquer ecrã.</p>
                <div className="f-ui"><span className="f-ui-b y"><Ico n="telefone" size={18} />Ligar agora</span><span className="f-ui-b g"><Ico n="whatsapp" size={18} />WhatsApp</span></div>
              </div></Revelar>
              <Revelar atraso={90}><div className="f-b">
                <h3>Informação num só sítio</h3><p>Serviços, horário, morada e mapa organizados.</p>
                <div className="f-ui f-ui-col"><span><Ico n="relogio" size={16} />Seg-Sex 9h-18h</span><span><Ico n="pin" size={16} />Rua das Flores, 25</span><span><Ico n="instagram" size={16} />@onegocio</span></div>
              </div></Revelar>
              <Revelar atraso={180}><div className="f-b">
                <h3>{nEstilosTxt[0].toUpperCase() + nEstilosTxt.slice(1)} estilos à escolha</h3><p>Do moderno ao minimal, em cada modelo.</p>
                <div className="f-ui f-estilos">{ESTILOS.map((e) => (<span key={e.id} className={`e-${e.id}`}>{e.nome}</span>))}</div>
              </div></Revelar>
            </div>
          </div>
        </section>

        <section id="como" className="f-sec f-alt">
          <div className="wrap">
            <Revelar><h2 className="f-h2">Do zero ao site publicado em 3 passos</h2></Revelar>
            <ol className="f-passos">
              <li><Revelar><div className="f-pi"><div className="f-pi-g"><i /><i className="on" /><i /><i /></div></div><span className="f-n">1</span><h3>Escolha o negócio</h3><p>Veja o exemplo completo do seu setor e escolha o estilo que mais gosta.</p></Revelar></li>
              <li><Revelar atraso={100}><div className="f-pi"><div className="f-pi-f"><i /><i /><i className="w" /></div></div><span className="f-n">2</span><h3>Preencha os dados</h3><p>Nome, telefone, cidade e serviços. Leva cerca de dois minutos.</p></Revelar></li>
              <li><Revelar atraso={200}><div className="f-pi"><div className="f-pi-p"><b>Publicado</b><i /><i /></div></div><span className="f-n">3</span><h3>Publique</h3><p>Confirme a compra e o site fica online no seu endereço.</p></Revelar></li>
            </ol>
            <Revelar><Link href="/modelos" className="btn btn-grande">Começar agora</Link></Revelar>
          </div>
        </section>

        <section id="preco" className="f-sec">
          <div className="wrap">
            <Revelar>
              <div className="f-preco">
                <div>
                  <h2 className="f-h2">Um preço simples e claro</h2>
                  <ul className="f-lista">{incluido.map((i) => <li key={i}><Ico n="visto" size={18} />{i}</li>)}</ul>
                </div>
                <div className="f-preco-cx">
                  <b>{vagasFundador === null ? "A confirmar" : (vagasFundador > 0 ? PRECO_FUNDADOR : PRECO) + " €"}</b>
                  <span>{vagasFundador === null ? "preço a confirmar no servidor" : vagasFundador > 0 ? "oferta fundador · " + vagasFundador + " vagas disponíveis" : "preço regular · oferta fundador esgotada"}</span>
                  <p>{vagasFundador === null ? "O servidor apresentará o valor exato antes de qualquer pagamento. Só haverá cobrança depois da sua confirmação." : vagasFundador > 0 ? "Depois da oferta, o preço regular do primeiro ano é " + PRECO + " €." : "A oferta de fundador já terminou."} A partir do segundo ano, a renovação custa {RENOVACAO} € por ano, num pagamento único.</p>
                  <p className="nota">Quando o registo de domínios próprios estiver ativo, a oferta incluirá um domínio standard até {DOMINIO_INCLUIDO_ATE} €/ano. O registo automático de domínios próprios ainda está em validação; até ser ativado, o site utiliza um endereço SiteFácil e não é cobrado qualquer domínio.</p>
                  <Link href="/modelos" className="btn btn-grande">Criar o meu site</Link>
                </div>
              </div>
            </Revelar>
          </div>
        </section>

        <section className="f-sec f-alt">
          <div className="wrap estreito">
            <Revelar><h2 className="f-h2">Perguntas frequentes</h2></Revelar>
            {perguntas.map(([q, a], i) => (<details key={q} className="faq" open={i < 2}><summary>{q}</summary><p>{a}</p></details>))}
            <p style={{ marginTop: 22 }}><Link href="/ajuda" className="f-conf-link">Não encontrou a resposta? Visite o Centro de Ajuda <span aria-hidden>→</span></Link></p>
          </div>
        </section>

        <section className="f-fim">
          <span className="f-glow f-g1" />
          <div className="wrap f-fim-in">
            <h2>Pronto para ter o seu negócio online?</h2>
            <p>Escolha o modelo, veja o resultado e publique quando estiver tudo certo.</p>
            <Link href="/modelos" className="btn btn-grande">Criar o meu site</Link>
            <Link href="/parceiros" className="f-link">Conhece negócios sem site? Torne-se parceiro</Link>
          </div>
        </section>
      </main>
      <Rodape />
      <BarraCta texto={vagasFundador === null ? "Consultar preço" : vagasFundador > 0 ? `Oferta fundador · ${PRECO_FUNDADOR} €` : `Preço regular · ${PRECO} €`} />
    </>
  );
}
