// Template ÚNICO de todos os sites. Cor, textos, ilustração e passos vêm do tipo de negócio.
import { CHAVE_COR, corSegura, corValida } from "@/lib/cor";
import type { SiteData } from "@/lib/types";
import { getTipo, getEstilo, getModeloDestaque, NEGOCIOS, VANTAGENS, PASSOS, CHAMADA, FAMILIA_TEMPLATE } from "@/lib/negocios";
import { fotosDe } from "@/lib/fotos";
import { MARCA } from "@/lib/config";
import Ico from "./Icones";
import HeroPhoto from "./HeroPhoto";
import SafeImage from "./SafeImage";
import { descricaoServico } from "@/lib/servicos";
import Cena from "./Cena";
import Animacoes from "./Animacoes";
import { Txt } from "./Txt";
import FotoSlot from "./FotoSlot";
import { MAX_GALERIA, itensGaleria, listaGaleria } from "@/lib/imagens";

const rede = (r: "instagram" | "facebook" | "tiktok", v?: string) => {
  const t = (v ?? "").trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t)) return t;
  const h = t.replace(/^@/, "").replace(/^(www\.)?(instagram|facebook|tiktok)\.com\/@?/i, "");
  return r === "tiktok" ? `https://www.tiktok.com/@${h}` : `https://www.${r}.com/${h}`;
};

// Miniaturas ("t") ficam dentro de outro link (o cartão do modelo): HTML não admite <a> dentro de <a>, por isso aí os links são só desenho.
// Definido fora do SiteView de propósito: dentro, cada render criava um componente novo e o editor perdia o foco a cada tecla.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function A({ t, href, target, rel, children, ...r }: any) {
  return t ? <span {...r} aria-disabled="true">{children}</span> : <a href={href} target={target} rel={rel} {...r}>{children}</a>;
}

export default function SiteView({ data, preview, demo, mini, animar, thumb, mobileThumb, desktopThumb, editavel }: { data: SiteData; preview?: boolean; demo?: boolean; mini?: boolean; animar?: boolean; thumb?: boolean; mobileThumb?: boolean; desktopThumb?: boolean; editavel?: boolean }) {
  const tipo = getTipo(data.tipo) ?? NEGOCIOS[0];
  const estilo = getEstilo(data.estilo);
  const modeloDestaque = getModeloDestaque(tipo.id, estilo);
  const layoutModelo = modeloDestaque?.layout ?? "base";
  const familiaTemplate = FAMILIA_TEMPLATE[tipo.id] ?? "servicos";
  const tel = data.telefone.replace(/\D/g, "");
  const wa = `https://wa.me/${tel.length === 9 ? "351" + tel : tel}`;
  const redes = (["instagram", "facebook", "tiktok"] as const).map((r) => [r, rede(r, data[r])] as const).filter(([, u]) => u);
  const mapa = data.morada ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${data.morada}, ${data.cidade}`)}` : "";
  const f = fotosDe(tipo.id, mini || thumb);
  // Fotos do cliente têm prioridade. As de exemplo do modelo só aparecem se o cliente não as esconder.
  const im = data.imagens ?? {};
  const fx = im.semExemplos ? null : f;
  const heroUrl = im.hero ?? fx?.hero;
  const heroM = im.hero ?? fx?.heroM;
  const heroEmMoldura = ["moderno", "elegante", "vidro", "minimal", "pop", "editorial", "industrial", "luxo", "organico"].includes(estilo);
  // Galeria: as fotos de série mantêm-se; trocar ou remover uma só mexe nessa.
  const itens = itensGaleria(im, f?.galeria);
  const galeria = itens.length ? itens : null;
  const semProprias = !im.hero && !im.galeria?.length && !im.sobre;
  const real = !preview && !demo;
  const passos = PASSOS[tipo.id] ?? [];
  const inicial = data.nome.trim().charAt(0).toUpperCase();
  const vendasDiretas = tipo.id === "vendas-diretas";

  // Textos: o que o cliente alterou (data.textos) ou o texto do modelo. Em modo de edição cada texto é editável.
  const tx = data.textos ?? {};
  const ed = !!editavel && !mini && !thumb;
  const T = (k: string, def: string) => (ed ? <Txt k={k} def={def} valor={tx[k]} /> : (tx[k] || def));
  const L = (url: string) => (ed || demo ? undefined : url); // em edição ou demonstração, os links não navegam

  const perguntas: [string, string, string][] = [
    ["orc", "Como posso pedir um orçamento?", `Ligue para ${data.telefone} ou envie uma mensagem por WhatsApp. Respondemos assim que possível.`],
    ...(data.morada ? ([["loc", "Onde estão localizados?", `${data.morada}, ${data.cidade}.`]] as [string, string, string][]) : []),
    ...(data.horario ? ([["hor", "Qual é o horário de atendimento?", `${data.horario}.`]] as [string, string, string][]) : []),
  ];

  const secoes = {
    vantagens: (
      <section key="vantagens" className={`st-w st-vant st-sec-vantagens st-vant-${estilo}`}>
        {(VANTAGENS[tipo.id] ?? []).map(([t, d], i) => (
          <div key={t} className="st-card" data-an="up" style={{ ["--i" as string]: i }}><span className="st-ic"><Ico n="visto" /></span><h3>{T(`vant.${i}.t`, t)}</h3><p>{T(`vant.${i}.d`, d)}</p></div>
        ))}
      </section>
    ),
    servicos: (
      <section key="servicos" id="servicos" className="st-sec st-sec-servicos">
        <div className="st-w">
          <span className="st-eyebrow" data-an="up">{T("serv.eyebrow", vendasDiretas ? "Descubra" : "O que fazemos")}</span>
          <h2 data-an="up" style={{ ["--i" as string]: 1 }}>{T("serv.titulo", vendasDiretas ? "O que pode encontrar" : "Os nossos serviços")}</h2>
          <div className={`st-serv st-serv-${estilo} st-serv-familia-${familiaTemplate}`}>
            {data.servicos.map((s, i) => (
              <div key={s} className="st-servico" data-an="up" style={{ ["--i" as string]: i % 6 }}><span className="st-num">{String(i + 1).padStart(2, "0")}</span><span className="st-ic"><Ico n={tipo.id} /></span><div><strong>{T(`serv.${i}.n`, s)}</strong>{(ed || descricaoServico(s) || tx[`serv.${i}.d`]) && <p>{T(`serv.${i}.d`, descricaoServico(s))}</p>}</div></div>
            ))}
          </div>
        </div>
      </section>
    ),
    como: (
      <section key="como" id="como" className="st-sec st-alt st-sec-como">
        <div className="st-w">
          <span className="st-eyebrow" data-an="up">{T("como.eyebrow", vendasDiretas ? "É muito simples" : "Simples e transparente")}</span>
          <h2 data-an="up" style={{ ["--i" as string]: 1 }}>{T("como.titulo", vendasDiretas ? "Como fazer a sua encomenda" : "Como trabalhamos")}</h2>
          <ol className={`st-passos st-passos-${estilo}`}>
            {passos.map(([t, d], i) => (<li key={t} data-an="up" style={{ ["--i" as string]: i }}><span className="st-passo-n">{i + 1}</span><h3>{T(`passo.${i}.t`, t)}</h3><p>{T(`passo.${i}.d`, d)}</p></li>))}
          </ol>
        </div>
      </section>
    ),
    sobre: (
      <section key="sobre" id="sobre" className="st-sec st-sec-sobre">
        <div className={`st-w st-sobre st-sobre-${estilo}`}>
          <div className="st-ilus" data-an="left"><Cena tipo={tipo.id} />{!thumb && (im.sobre ? <SafeImage className="st-foto" src={im.sobre} alt={`${tipo.nome} — apresentação de ${data.nome}`} loading="lazy" decoding="async" width={900} height={675} /> : fx && semProprias ? <SafeImage className="st-foto" src={fx.sobre} alt={`${tipo.nome} — apresentação de ${data.nome}`} loading="lazy" decoding="async" width={900} height={675} /> : null)}{ed && <FotoSlot slot="sobre" rotulo={im.sobre ? "Mudar esta foto" : "Juntar uma foto"} modo="cobrir" tem={!!im.sobre} remover />}</div>
          <div data-an="right">
            <span className="st-eyebrow">{T("sobre.eyebrow", vendasDiretas ? "A sua consultora" : "Quem somos")}</span>
            <h2>{T("sobre.titulo", vendasDiretas ? `Um acompanhamento próximo e personalizado` : `Sobre ${data.nome}`)}</h2>
            <p className="st-texto">{T("sobre.texto", data.descricao)}</p>
            <ul className="st-info">
              {data.horario && <li><Ico n="relogio" size={20} /><span><b>{T("info.hor", "Horário")}</b>{data.horario}</span></li>}
              <li><Ico n="pin" size={20} /><span><b>{T("info.loc", "Localização")}</b>{data.morada ? `${data.morada}, ` : ""}{data.cidade}</span></li>
              <li><Ico n="telefone" size={20} /><span><b>{T("info.tel", "Telefone")}</b>{data.telefone}</span></li>
            </ul>
          </div>
        </div>
      </section>
    ),
    galeria: (galeria || ed) && !mini ? (
        <section key="galeria" id="galeria" className="st-sec st-alt st-sec-galeria">
          <div className="st-w">
            <span className="st-eyebrow" data-an="up">{T("gal.eyebrow", "O nosso trabalho")}</span>
            <h2 data-an="up" style={{ ["--i" as string]: 1 }}>{T("gal.titulo", "Galeria")}</h2>
            <div className={`st-gal st-gal-familia-${familiaTemplate}${im.galeria || !galeria ? " st-gal-livre" : ""}`}>{(galeria ?? []).map((it, k) => (<div key={it.url} className={`st-gi st-gi${k + 1}`} data-an="zoom" style={{ ["--i" as string]: k }}><SafeImage className="st-foto" src={it.url} alt={`${tipo.nome}: exemplo de trabalho ${k + 1}`} loading="lazy" decoding="async" width={700} height={525} />{ed && <FotoSlot slot={`g:${it.i}`} rotulo="Mudar esta foto" modo="cobrir" tem remover />}</div>))}{ed && listaGaleria(im, f?.galeria.length ?? 0).length < MAX_GALERIA && <div className="st-gi st-gi-novo"><FotoSlot slot="g:novo" rotulo="Adicionar fotos" modo="cobrir" visivel /></div>}</div>
          </div>
        </section>
      ) : null,
    faq: perguntas.length > 0 ? (
        <section key="faq" id="perguntas" className="st-sec st-alt st-sec-faq">
          <div className="st-w st-faq-w">
            <h2 data-an="up">{T("faq.titulo", "Perguntas frequentes")}</h2>
            {perguntas.map(([id, q, a], i) => (<details key={id} open={ed || undefined} className="st-faq" data-an="up" style={{ ["--i" as string]: i }}><summary>{T(`faq.${id}.q`, q)}</summary><p>{T(`faq.${id}.a`, a)}</p></details>))}
          </div>
        </section>
      ) : null,
    cta: (
      <section key="cta" className="st-w st-cta-w st-sec-cta">
        <div className="st-cta" data-an="zoom">
          <span className="st-blob st-b2" />
          <h2>{T("cta.titulo", CHAMADA[tipo.id] ?? "Fale connosco.")}</h2>
          <p>{T("cta.sub", vendasDiretas ? "Envie-me uma mensagem para receber informações, conhecer as campanhas e confirmar disponibilidade." : "Ligue ou envie mensagem. Respondemos o mais depressa possível.")}</p>
          <div className="st-botoes">
            <A t={thumb || demo} className="st-btn st-btn-claro" href={L(`tel:${tel}`)}><Ico n="telefone" size={20} />{T("cta.ligar", "Ligar agora")}</A>
            <A t={thumb || demo} className="st-btn st-btn-vazio" href={L(wa)}><Ico n="whatsapp" size={20} />{T("cta.wa", "WhatsApp")}</A>
          </div>
        </div>
      </section>
    ),
    contacto: (
      <section key="contacto" id="contacto" className="st-sec st-sec-contacto">
        <div className="st-w">
          <span className="st-eyebrow" data-an="up">{T("cont.eyebrow", vendasDiretas ? "Fale comigo" : "Fale connosco")}</span>
          <h2 data-an="up" style={{ ["--i" as string]: 1 }}>{T("cont.titulo", vendasDiretas ? "Peça informações ou catálogo" : "Contacto")}</h2>
          <div className="st-contacto">
            <div className="st-lista" data-an="left">
              <A t={thumb || demo} className="st-linha" href={L(`tel:${tel}`)}><span className="st-ic"><Ico n="telefone" size={20} /></span>{data.telefone}</A>
              {data.email && <A t={thumb || demo} className="st-linha" href={L(`mailto:${data.email}`)}><span className="st-ic"><Ico n="email" size={20} /></span>{data.email}</A>}
              {data.morada && <p className="st-linha"><span className="st-ic"><Ico n="pin" size={20} /></span>{data.morada}, {data.cidade}</p>}
              {data.horario && <p className="st-linha"><span className="st-ic"><Ico n="relogio" size={20} /></span>{data.horario}</p>}
            </div>
            <div className="st-lista" data-an="right">
              <div className="st-botoes">
                <A t={thumb || demo} className="st-btn" href={L(wa)}><Ico n="whatsapp" size={20} />{T("cont.wa", vendasDiretas ? "Pedir catálogo no WhatsApp" : "Falar no WhatsApp")}</A>
                {mapa && <A t={thumb || demo} className="st-btn st-btn-escuro" href={L(mapa)} target="_blank" rel="noreferrer"><Ico n="pin" size={20} />{T("cont.mapa", "Ver no mapa")}</A>}
              </div>
              {redes.length > 0 && (
                <div className="st-redes"><span>{T("cont.redes", "Siga-nos")}</span>{redes.map(([r, u]) => (<A t={thumb || demo} key={r} href={u} target="_blank" rel="noreferrer" aria-label={r}><Ico n={r} size={22} /></A>))}</div>
              )}
            </div>
          </div>
        </div>
      </section>
    ),
    rodape: (
      <footer key="rodape" className="st-rodape">
        <div className="st-w">
          <strong>{data.nome}</strong>
          <span>© {new Date().getFullYear()} {data.nome}. Site criado com {MARCA}.</span>
          {vendasDiretas && <small className="st-aviso-marca">Consultora independente. Este site não é o site oficial nem representa diretamente as marcas dos produtos apresentados.</small>}
        </div>
      </footer>
    ),
  };
  const ordemSecoes: Record<string, (keyof typeof secoes)[]> = {
    organico: ["sobre", "servicos", "galeria", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    moderno: ["vantagens", "servicos", "como", "sobre", "galeria", "faq", "cta", "contacto", "rodape"],
    elegante: ["sobre", "servicos", "galeria", "como", "vantagens", "faq", "cta", "contacto", "rodape"],
    ousado: ["servicos", "galeria", "vantagens", "como", "sobre", "cta", "faq", "contacto", "rodape"],
    vidro: ["sobre", "vantagens", "servicos", "como", "galeria", "faq", "cta", "contacto", "rodape"],
    minimal: ["servicos", "sobre", "como", "vantagens", "galeria", "faq", "contacto", "cta", "rodape"],
    pop: ["vantagens", "galeria", "servicos", "como", "sobre", "cta", "faq", "contacto", "rodape"],
    editorial: ["sobre", "galeria", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    natureza: ["sobre", "vantagens", "galeria", "servicos", "como", "cta", "faq", "contacto", "rodape"],
    industrial: ["servicos", "vantagens", "como", "sobre", "galeria", "cta", "contacto", "faq", "rodape"],
    luxo: ["galeria", "sobre", "vantagens", "servicos", "como", "faq", "cta", "contacto", "rodape"],
  };
  const ordemPorFamilia: Record<string, (keyof typeof secoes)[]> = {
    tecnico: ["servicos", "vantagens", "como", "sobre", "galeria", "faq", "cta", "contacto", "rodape"],
    servicos: ["vantagens", "servicos", "como", "sobre", "faq", "galeria", "cta", "contacto", "rodape"],
    beleza: ["sobre", "vantagens", "galeria", "servicos", "como", "faq", "cta", "contacto", "rodape"],
    hospitalidade: ["galeria", "servicos", "vantagens", "sobre", "como", "faq", "cta", "contacto", "rodape"],
    portfolio: ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    imobiliario: ["galeria", "sobre", "vantagens", "servicos", "como", "faq", "cta", "contacto", "rodape"],
    consultoria: ["sobre", "vantagens", "servicos", "como", "galeria", "faq", "cta", "contacto", "rodape"],
  };
  const ordemPorLayout: Record<string, (keyof typeof secoes)[]> = {
    "organic-editorial": ["sobre", "galeria", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    conversion: ["servicos", "vantagens", "como", "sobre", "faq", "galeria", "cta", "contacto", "rodape"],
    editorial: ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    classic: ["sobre", "servicos", "como", "vantagens", "galeria", "faq", "cta", "contacto", "rodape"],
    workshop: ["servicos", "galeria", "vantagens", "como", "sobre", "faq", "cta", "contacto", "rodape"],
    technical: ["servicos", "como", "vantagens", "sobre", "faq", "galeria", "cta", "contacto", "rodape"],
    care: ["vantagens", "servicos", "sobre", "como", "galeria", "faq", "cta", "contacto", "rodape"],
    salon: ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    barber: ["sobre", "servicos", "galeria", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    studio: ["sobre", "vantagens", "servicos", "galeria", "como", "faq", "cta", "contacto", "rodape"],
    dining: ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    property: ["galeria", "servicos", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    craft: ["galeria", "servicos", "sobre", "como", "vantagens", "faq", "cta", "contacto", "rodape"],
    landscape: ["galeria", "sobre", "servicos", "como", "vantagens", "faq", "cta", "contacto", "rodape"],
    laundry: ["servicos", "vantagens", "como", "sobre", "faq", "galeria", "cta", "contacto", "rodape"],
    fitness: ["sobre", "servicos", "vantagens", "galeria", "como", "faq", "cta", "contacto", "rodape"],
    bakery: ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    catalog: ["servicos", "vantagens", "sobre", "galeria", "como", "faq", "cta", "contacto", "rodape"],
    "laundry-editorial": ["sobre", "servicos", "vantagens", "galeria", "como", "faq", "cta", "contacto", "rodape"],
    "workshop-clean": ["servicos", "sobre", "vantagens", "como", "galeria", "faq", "cta", "contacto", "rodape"],
    "dining-bistro": ["servicos", "galeria", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "build-showcase": ["galeria", "servicos", "sobre", "como", "vantagens", "faq", "cta", "contacto", "rodape"],
    "electric-grid": ["servicos", "vantagens", "como", "sobre", "galeria", "faq", "cta", "contacto", "rodape"],
    "clean-air": ["vantagens", "sobre", "servicos", "como", "galeria", "faq", "cta", "contacto", "rodape"],
    "barber-club": ["galeria", "servicos", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "property-listing": ["servicos", "galeria", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "garden-studio": ["sobre", "servicos", "galeria", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "plumbing-calm": ["servicos", "sobre", "vantagens", "como", "faq", "galeria", "cta", "contacto", "rodape"],
    "photo-contact-sheet": ["galeria", "sobre", "vantagens", "servicos", "como", "faq", "cta", "contacto", "rodape"],
    "salon-noir": ["galeria", "servicos", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "beauty-gallery": ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "fitness-coach": ["sobre", "vantagens", "servicos", "como", "galeria", "faq", "cta", "contacto", "rodape"],
    "bakery-counter": ["servicos", "galeria", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "painter-studio": ["galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
    "direct-edit": ["servicos", "galeria", "sobre", "vantagens", "como", "faq", "cta", "contacto", "rodape"],
  };
  const ordemAtiva = ordemSecoes[estilo] ?? ordemPorLayout[layoutModelo] ?? ordemPorFamilia[familiaTemplate];
  const navConfig: Record<string, { href: string; key: string; label: string }> = {
    servicos: { href: "#servicos", key: "nav.servicos", label: vendasDiretas ? "Produtos" : "Serviços" },
    como: { href: "#como", key: "nav.como", label: vendasDiretas ? "Como encomendar" : "Como trabalhamos" },
    sobre: { href: "#sobre", key: "nav.sobre", label: "Sobre" },
    galeria: { href: "#galeria", key: "nav.galeria", label: "Galeria" },
    contacto: { href: "#contacto", key: "nav.contacto", label: "Contacto" },
  };
  const navItens = ordemAtiva.filter((secao) => navConfig[secao] && (secao !== "galeria" || (!mini && (!!galeria || ed))));
  return (
    <div id="topo" className={`site st-layout-${estilo}${real ? " site-real" : ""}`} data-thumb={thumb ? "true" : undefined} data-mobile-thumb={mobileThumb ? "true" : undefined} data-desktop-thumb={desktopThumb ? "true" : undefined} data-estilo={estilo} data-tipo={tipo.id} data-familia={familiaTemplate} data-layout={layoutModelo} style={{ ["--base" as string]: corValida(data.textos?.[CHAVE_COR]) ? corSegura(data.textos![CHAVE_COR]) : tipo.cor, ["--hero-foto" as string]: heroUrl ? `url(${JSON.stringify(heroUrl)})` : "none", ["--hero-foto-m" as string]: heroM ? `url(${JSON.stringify(heroM)})` : "none" }}>
      {(!mini || animar) && !thumb && <Animacoes />}
      {preview && !demo && <div className="st-preview-label">Pré-visualização</div>}

      <header className="st-topo">
        <div className="st-w st-topo-in">
          <A t={thumb || demo} href={L("#topo")} className="st-marca"><span className={`st-logo${im.logo ? " st-logo-img" : ""}`}><span className="st-logo-fallback">{inicial}</span>{im.logo && <SafeImage src={im.logo} alt="" width={38} height={38} decoding="async" />}{ed && <FotoSlot slot="logo" rotulo="Mudar o logótipo" modo="cobrir" />}</span><strong className="st-nome">{data.nome}</strong></A>
          <nav className="st-nav" aria-label="Navegação principal">{navItens.map((secao) => { const item = navConfig[secao]; return <A key={secao} t={thumb || demo} href={L(item.href)}>{T(item.key, item.label)}</A>; })}</nav>
          <A t={thumb || demo} className="st-btn st-btn-peq st-topo-ligar" href={L(`tel:${tel}`)}><Ico n="telefone" size={18} />{T("topo.ligar", "Ligar")}</A>
          {(!mini || mobileThumb) && (!thumb || mobileThumb) && (
            <details className="st-mobile-menu">
              <summary aria-label="Abrir ou fechar navegação" title="Menu">
                <span /><span /><span />
              </summary>
              <div className="st-mobile-menu-panel">
                <nav aria-label="Navegação do website">
                  {navItens.map((secao) => { const item = navConfig[secao]; return <A key={secao} t={thumb} className="st-mobile-menu-link" href={item.href}>{T(item.key, item.label)}<span aria-hidden="true">↗</span></A>; })}
                </nav>
                <A t={thumb || demo} className="st-btn st-mobile-menu-cta" href={L(`tel:${tel}`)}><Ico n="telefone" size={18} />{T("topo.ligar", "Ligar agora")}</A>
              </div>
            </details>
          )}
        </div>
      </header>

      {(!mini || mobileThumb) && (!thumb || mobileThumb) && <section className={`st-mobile-hero st-mobile-hero-${familiaTemplate} st-mobile-hero-estilo-${estilo}${heroUrl ? " st-mobile-hero-has-photo" : ""}`}>
        {["beleza", "hospitalidade", "portfolio", "imobiliario"].includes(familiaTemplate) ? (
          <div className="st-mobile-hero-visual st-mobile-hero-visual-cover">
            {heroUrl ? <HeroPhoto src={heroUrl} mobileSrc={heroM} /> : <Cena tipo={tipo.id} />}
            <div className="st-mobile-hero-overlay">
              <span className="st-mobile-hero-location"><Ico n="pin" size={14} />{data.cidade}</span>
              <h1>{T("hero.titulo", tipo.titulo(data.nome, data.cidade))}</h1>
            </div>
          </div>
        ) : null}
        <div className="st-mobile-hero-content">
          {!["beleza", "hospitalidade", "portfolio", "imobiliario"].includes(familiaTemplate) && (
            <>
              <span className="st-mobile-hero-location"><Ico n="pin" size={14} />{data.cidade}</span>
              <h1>{T("hero.titulo", tipo.titulo(data.nome, data.cidade))}</h1>
            </>
          )}
          <p>{T("hero.sub", data.descricao)}</p>
          <div className="st-mobile-hero-actions">
            <A t={thumb || demo} className="st-btn st-btn-claro" href={L(`tel:${tel}`)}><Ico n="telefone" size={18} />{T("hero.ligar", "Ligar agora")}</A>
            <A t={thumb || demo} className="st-btn st-btn-vazio" href={L(wa)}><Ico n="whatsapp" size={18} />{T("hero.wa", "WhatsApp")}</A>
          </div>
          {data.horario && <p className="st-mobile-hero-hours"><Ico n="relogio" size={15} />{data.horario}</p>}
          {!["beleza", "hospitalidade", "portfolio", "imobiliario"].includes(familiaTemplate) && (
            <div className="st-mobile-hero-visual">
              {heroUrl ? <HeroPhoto src={heroUrl} mobileSrc={heroM} /> : <Cena tipo={tipo.id} />}
            </div>
          )}
        </div>
      </section>}

      <section className={`st-hero st-hero-${estilo}${heroUrl ? " st-com-foto" : ""}`}>
        {heroUrl && !heroEmMoldura && <div className="st-foto st-kb" aria-hidden="true"><HeroPhoto src={heroUrl} mobileSrc={heroM} /></div>}
        {ed && <FotoSlot slot="hero" rotulo={im.hero ? "Mudar a foto do topo" : "Juntar a foto do topo"} modo="pilula" tem={!!im.hero} remover />}
        {fx?.video && !im.hero && !mini && <video className="st-video" src={fx.video} poster={fx.hero} autoPlay muted loop playsInline preload="metadata" />}
        <span className="st-blob st-b1" /><span className="st-blob st-b2" />
        <div className="st-w st-hero-in">
          <div className="st-hero-txt">
            <span className="st-chip"><Ico n="pin" size={16} />{data.cidade}</span>
            <h1>{T("hero.titulo", tipo.titulo(data.nome, data.cidade))}</h1>
            <p>{T("hero.sub", data.descricao)}</p>
            <div className="st-botoes">
              <A t={thumb || demo} className="st-btn st-btn-claro" href={L(`tel:${tel}`)}><Ico n="telefone" size={20} />{T("hero.ligar", "Ligar agora")}</A>
              <A t={thumb || demo} className="st-btn st-btn-vazio" href={L(wa)}><Ico n="whatsapp" size={20} />{T("hero.wa", "WhatsApp")}</A>
            </div>
            {data.horario && <p className="st-hora"><Ico n="relogio" size={18} />{data.horario}</p>}
          </div>
          <div className={`st-hero-arte${heroEmMoldura && heroUrl ? " st-hero-arte-foto" : ""}`}>{heroEmMoldura && heroUrl ? <HeroPhoto src={heroUrl} mobileSrc={heroM} /> : <Cena tipo={tipo.id} />}</div>
        </div>
        <svg className="st-onda" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden><path d="M0 40c240 60 480 60 720 20s480-40 720 10V80H0z" fill="#fff" /></svg>
      </section>



      {thumb ? <>{secoes.servicos}{secoes.vantagens}</> : ordemAtiva.map((secao) => secoes[secao])}

      {real && (
        <div className="st-acoes">
          <A t={thumb || demo} href={L(`tel:${tel}`)}><Ico n="telefone" size={20} />Ligar</A>
          <A t={thumb || demo} href={L(wa)}><Ico n="whatsapp" size={20} />WhatsApp</A>
        </div>
      )}
    </div>
  );
}
