import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const siteView = readFileSync("src/components/SiteView.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");
const gallery = readFileSync("src/app/modelos/page.tsx", "utf8");
const comparator = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");
const roadmap = readFileSync("docs/TEMPLATE_ROADMAP.md", "utf8");
const destaqueBlock = negocios.split("export const MODELOS_DESTAQUE")[1]?.split("export const MODELOS_ALTERNATIVOS")[0] ?? "";

const pilots = [
  { business: "canalizador", style: "moderno", layout: "conversion", title: "Assistência imediata" },
  { business: "fotografia", style: "luxo", layout: "editorial", title: "Portefólio editorial" },
  { business: "construcao", style: "elegante", layout: "classic", title: "Obra de confiança" },
  { business: "mecanico", style: "moderno", layout: "workshop", title: "Oficina de confiança" },
  { business: "eletricista", style: "minimal", layout: "technical", title: "Instalação inteligente" },
  { business: "limpezas", style: "minimal", layout: "care", title: "Limpeza com cuidado" },
  { business: "cabeleireiro", style: "elegante", layout: "salon", title: "Atelier de cabelo" },
  { business: "barbearia", style: "luxo", layout: "barber", title: "Barbearia urbana" },
  { business: "estetica", style: "elegante", layout: "studio", title: "Estúdio de beleza" },
  { business: "restaurante", style: "luxo", layout: "dining", title: "Mesa com identidade" },
  { business: "imobiliaria", style: "elegante", layout: "property", title: "Imóveis em destaque" },
  { business: "pintor", style: "minimal", layout: "craft", title: "Pintura e acabamentos" },
  { business: "jardinagem", style: "elegante", layout: "landscape", title: "Jardins com vida" },
  { business: "lavandaria", style: "minimal", layout: "laundry", title: "Lavandaria simples" },
  { business: "personal", style: "moderno", layout: "fitness", title: "Treino à medida" },
  { business: "pastelaria", style: "elegante", layout: "bakery", title: "Pastelaria artesanal" },
  { business: "vendas-diretas", style: "moderno", layout: "catalog", title: "Catálogo pessoal" },
];

test("os modelos de referência têm atividade, estilo, layout e nome próprios", () => {
  for (const pilot of pilots) {
    const entry = new RegExp(`(?:"${pilot.business}"|${pilot.business}):\\s*\\{[\\s\\S]*?estilo: "${pilot.style}"[\\s\\S]*?layout: "${pilot.layout}"[\\s\\S]*?nome: "${pilot.title}"`);
    assert.match(destaqueBlock, entry);
  }
});

test("o renderer resolve o modelo pela atividade e estilo sem exigir um novo campo persistido", () => {
  assert.match(siteView, /getModeloDestaque\(tipo\.id, estilo\)/);
  assert.match(siteView, /data-layout=\{layoutModelo\}/);
  assert.match(siteView, /ordemPorLayout\[layoutModelo\]/);
  assert.match(siteView, /\?\? "base"/);
});

test("cada modelo tem direção de arte desktop e mobile própria", () => {
  for (const pilot of pilots) {
    assert.ok(css.includes(`.site[data-layout="${pilot.layout}"] .st-hero`));
  }
  assert.match(css, /@media \(max-width: 899px\)[\s\S]*?data-layout="conversion"/);
  assert.match(css, /data-layout="editorial"[\s\S]*?st-sec-galeria/);
  assert.match(css, /data-layout="classic"[\s\S]*?st-sec-servicos/);
  assert.match(css, /data-layout="workshop"[\s\S]*?st-sec-galeria/);
  assert.match(css, /data-layout="technical"[\s\S]*?st-sec-servicos/);
  assert.match(css, /data-layout="care"[\s\S]*?st-sec-como/);
  assert.match(css, /data-layout="salon"[\s\S]*?st-sec-galeria/);
  assert.match(css, /data-layout="barber"[\s\S]*?st-sec-servicos/);
  assert.match(css, /data-layout="studio"[\s\S]*?st-sec-vantagens/);
  assert.match(css, /data-layout="dining"[\s\S]*?st-sec-galeria/);
  assert.match(css, /data-layout="property"[\s\S]*?st-sec-servicos/);
  assert.match(css, /data-layout="craft"[\s\S]*?st-sec-galeria/);
  assert.match(css, /data-layout="bakery"[\s\S]*?st-sec-galeria/);
  assert.match(css, /data-layout="catalog"[\s\S]*?st-serv/);
  assert.ok(css.includes('.site[data-layout="bakery"] .st-hero.st-com-foto .st-hero-in') && css.includes("minmax(280px,1.1fr) !important"));
  assert.ok(css.includes('.site[data-layout="catalog"] .st-hero.st-com-foto .st-hero-in') && css.includes("minmax(260px,.75fr) !important"));
  assert.ok(css.includes('.site[data-layout="bakery"] .st-hero.st-com-foto .st-hero-in { padding-top:46px !important; padding-bottom:64px !important; }'));
  assert.ok(css.includes('.site[data-layout="catalog"] .st-hero.st-com-foto .st-hero-in { padding-top:56px !important; padding-bottom:72px !important; }'));
  assert.ok(css.includes('.site[data-layout="catalog"] .st-hero .st-hero-txt > p,') && css.includes("color:#5d5273 !important;"));
});

test("Pastelaria e Vendas Diretas preservam a ordem de conteúdo específica", () => {
  const bakeryOrder = siteView.match(/bakery:\s*\[([^\]]+)\]/)?.[1] ?? "";
  const catalogOrder = siteView.match(/catalog:\s*\[([^\]]+)\]/)?.[1] ?? "";
  assert.deepEqual([...bakeryOrder.matchAll(/"([^"]+)"/g)].map((item) => item[1]), [
    "galeria", "sobre", "servicos", "vantagens", "como", "faq", "cta", "contacto", "rodape",
  ]);
  assert.deepEqual([...catalogOrder.matchAll(/"([^"]+)"/g)].map((item) => item[1]), [
    "servicos", "vantagens", "sobre", "galeria", "como", "faq", "cta", "contacto", "rodape",
  ]);
});

test("os dois layouts recentes mantêm tokens de contraste e CTAs legíveis", () => {
  assert.ok(css.includes("--bakery-paper:#fffaf2"));
  assert.ok(css.includes("color:#70594b"));
  assert.ok(css.includes('.site[data-layout="catalog"] .st-hero .st-hero-txt > p'));
  assert.ok(css.includes("color:#5d5273 !important;"));
  assert.ok(css.includes('.site[data-layout="catalog"] .st-btn { background:#6d28d9;'));
  assert.ok(css.includes("color:#fff;"));
});
test("os nomes dos modelos-piloto aparecem nos estilos da atividade selecionada", () => {
  assert.match(gallery, /<EstilosPorAtividade/);
  assert.match(comparator, /getModeloDestaque/);
  assert.match(comparator, /estiloComparacao === "recomendado" \? ids\[0\] : estiloComparacao/);
  for (const pilot of pilots) assert.ok(negocios.includes(pilot.title));
});


test("dezassete atividades oferecem uma composição estrutural alternativa", () => {
  const alternatives = [
    { business: "lavandaria", style: "moderno", layout: "laundry-editorial", title: "Lavandaria urbana" },
    { business: "mecanico", style: "minimal", layout: "workshop-clean", title: "Oficina essencial" },
    { business: "restaurante", style: "moderno", layout: "dining-bistro", title: "Bistrô contemporâneo" },
    { business: "construcao", style: "moderno", layout: "build-showcase", title: "Obras em destaque" },
    { business: "eletricista", style: "elegante", layout: "electric-grid", title: "Instalações em detalhe" },
    { business: "limpezas", style: "elegante", layout: "clean-air", title: "Espaços cuidados" },
    { business: "barbearia", style: "moderno", layout: "barber-club", title: "Clube do barbeiro" },
    { business: "imobiliaria", style: "minimal", layout: "property-listing", title: "Imóveis com destaque" },
    { business: "jardinagem", style: "natureza", layout: "garden-studio", title: "Atelier verde" },
    { business: "canalizador", style: "elegante", layout: "plumbing-calm", title: "Canalização cuidada" },
    { business: "fotografia", style: "minimal", layout: "photo-contact-sheet", title: "Arquivo fotográfico" },
    { business: "cabeleireiro", style: "luxo", layout: "salon-noir", title: "Atelier noturno" },
    { business: "estetica", style: "luxo", layout: "beauty-gallery", title: "Galeria de beleza" },
    { business: "personal", style: "minimal", layout: "fitness-coach", title: "Treino com método" },
    { business: "pastelaria", style: "moderno", layout: "bakery-counter", title: "Balcão contemporâneo" },
    { business: "pintor", style: "elegante", layout: "painter-studio", title: "Atelier de pintura" },
    { business: "vendas-diretas", style: "elegante", layout: "direct-edit", title: "Seleção pessoal" },
  ];
  const alternativesBlock = negocios.split("export const MODELOS_ALTERNATIVOS")[1]?.split("export const getModeloDestaque")[0] ?? "";
  const estilosBlock = negocios.split("export const ESTILOS = [")[1]?.split("] as const")[0] ?? "";
  const recomendadosBlock = negocios.split("export const MODELOS_RECOMENDADOS")[1]?.split("export const ESTILOS_RECOMENDADOS")[0] ?? "";
  assert.equal(new Set(alternatives.map((variant) => variant.business)).size, 17, "cada alternativa deve pertencer a uma atividade única");
  assert.ok(alternativesBlock.length > 0, "o mapa de modelos alternativos deve existir");
  assert.match(negocios, /MODELOS_ALTERNATIVOS\[tipoId\]/);
  for (const variant of alternatives) {
    const businessKey = variant.business.includes("-") ? '"' + variant.business + '"' : variant.business;
    const start = alternativesBlock.indexOf(businessKey + ": [{");
    assert.notEqual(start, -1, "atividade alternativa " + variant.business + " deve existir");
    const end = alternativesBlock.indexOf("}],", start);
    const entry = alternativesBlock.slice(start, end === -1 ? undefined : end + 2);
    assert.ok(entry.includes('estilo: "' + variant.style + '"'));
    assert.ok(estilosBlock.includes('id: "' + variant.style + '"'), `o estilo ${variant.style} deve continuar disponível no catálogo`);
    const recommendationKey = variant.business.includes("-") ? '"' + variant.business + '"' : variant.business;
    const recomendadosDaAtividade = recomendadosBlock.split(recommendationKey + ": [")[1]?.split("]")[0] ?? "";
    assert.ok(recomendadosDaAtividade.includes('"' + variant.style + '"'), `a variante ${variant.title} deve estar entre os três estilos visíveis na galeria`);
    assert.ok(entry.includes('layout: "' + variant.layout + '"'));
    assert.ok(entry.includes('nome: "' + variant.title + '"'));
    assert.ok(css.includes('.site[data-layout="' + variant.layout + '"] .st-hero'));
    assert.ok(siteView.includes('"' + variant.layout + '": ['));
  }
});

test("as variantes secundárias têm adaptação mobile própria", () => {
  assert.match(css, /@media \(max-width: 899px\)[\s\S]*?data-layout="laundry-editorial"[\s\S]*?data-layout="workshop-clean"[\s\S]*?data-layout="dining-bistro"/);
  for (const layout of ["build-showcase", "electric-grid", "clean-air"]) {
    assert.ok(css.includes(`.site[data-layout="${layout}"] .st-hero-in`), `${layout} deve ter hero próprio`);
    assert.ok(css.includes(`.site[data-layout="${layout}"] .st-hero-arte`), `${layout} deve ter composição visual própria`);
  }
  assert.match(css, /@media \(max-width:899px\)[\s\S]*?data-layout="build-showcase"[\s\S]*?data-layout="electric-grid"[\s\S]*?data-layout="clean-air"/);
  assert.match(css, /@media \(max-width:899px\)[\s\S]*?data-layout="barber-club"[\s\S]*?data-layout="property-listing"[\s\S]*?data-layout="garden-studio"/);
  for (const layout of ["plumbing-calm", "photo-contact-sheet", "salon-noir"]) {
    assert.ok(css.includes(`.site[data-layout="${layout}"] .st-hero-in`), `${layout} deve ter hero próprio`);
    assert.ok(css.includes(`.site[data-layout="${layout}"] .st-hero-arte`), `${layout} deve ter composição visual própria`);
  }
  assert.match(css, /@media \(max-width:899px\)[\s\S]*?data-layout="plumbing-calm"[\s\S]*?data-layout="photo-contact-sheet"[\s\S]*?data-layout="salon-noir"/);
  for (const layout of ["beauty-gallery", "fitness-coach", "bakery-counter", "painter-studio", "direct-edit"]) {
    assert.ok(css.includes(`.site[data-layout="${layout}"] .st-hero-in`), `${layout} deve ter hero próprio`);
    assert.ok(css.includes(`.site[data-layout="${layout}"] .st-hero-arte`), `${layout} deve ter composição visual própria`);
  }
  assert.match(css, /@media \(max-width:899px\)[\s\S]*?data-layout="beauty-gallery"[\s\S]*?data-layout="fitness-coach"[\s\S]*?data-layout="bakery-counter"/);
  assert.ok(css.includes('@media (max-width:899px) {\n  .site[data-layout="painter-studio"]'));
  assert.ok(css.includes('@media (max-width:480px) {\n  .site[data-layout="painter-studio"]'));
});


test("todas as 17 variantes têm regras responsivas e sequência de secções exclusivas", () => {
  const layouts = [
    "laundry-editorial", "workshop-clean", "dining-bistro", "build-showcase",
    "electric-grid", "clean-air", "barber-club", "property-listing", "garden-studio",
    "plumbing-calm", "photo-contact-sheet", "salon-noir", "beauty-gallery",
    "fitness-coach", "bakery-counter", "painter-studio", "direct-edit",
  ];
  const tabletCss = css.slice(css.indexOf("@media (max-width:899px)"));
  const mobileCss = css.slice(css.indexOf("@media (max-width:480px)"));
  const orderBlock = siteView.split("const ordemPorLayout:")[1]?.split("const ordemAtiva")[0] ?? "";

  for (const layout of layouts) {
    assert.ok(css.includes('.site[data-layout="' + layout + '"] .st-hero'), layout + " deve ter direção visual desktop");
    assert.ok(tabletCss.includes('data-layout="' + layout + '"'), layout + " deve ter regra tablet");
    assert.ok(mobileCss.includes('data-layout="' + layout + '"'), layout + " deve ter regra mobile");
    const order = orderBlock.match(new RegExp('"' + layout + '": \\[([^\\]]+)\\]'))?.[1] ?? "";
    const sections = [...order.matchAll(/"([^"]+)"/g)].map((item) => item[1]);
    assert.equal(sections.length, 9, layout + " deve definir as nove secções");
    assert.equal(new Set(sections).size, 9, layout + " não pode repetir secções");
    assert.deepEqual(sections.slice(-3), ["faq", "cta", "contacto"].concat(["rodape"]).slice(-3), layout + " deve preservar contacto e rodapé no final");
  }
});

test("as variantes imobiliária e jardinagem têm uma hierarquia editorial diferente do modelo principal", () => {
  const orderBlock = siteView.split("const ordemPorLayout:")[1]?.split("const ordemAtiva")[0] ?? "";
  const readOrder = (layout) => {
    const escaped = layout.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = orderBlock.match(new RegExp('"' + escaped + '": \\[([^\\]]+)\\]'));
    return [...(match?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((item) => item[1]);
  };

  const property = readOrder("property");
  const propertyListing = readOrder("property-listing");
  const landscape = readOrder("landscape");
  const gardenStudio = readOrder("garden-studio");

  assert.equal(propertyListing[0], "servicos", "a montra alternativa deve começar pelas oportunidades/imóveis");
  assert.equal(gardenStudio[0], "sobre", "o atelier verde deve começar pela apresentação do espaço e abordagem");
  assert.notDeepEqual(propertyListing, property, "a alternativa imobiliária não pode repetir a ordem principal");
  assert.notDeepEqual(gardenStudio, landscape, "a alternativa de jardinagem não pode repetir a ordem principal");

  for (const order of [propertyListing, gardenStudio]) {
    assert.equal(order.length, 9);
    assert.equal(new Set(order).size, 9, "cada secção deve aparecer uma única vez");
  }
});


test("as 17 atividades têm fotografias de demonstração completas e sem reutilização", () => {
  const fotos = readFileSync("src/lib/fotos.ts", "utf8");
  const idsUsados = [];
  for (const pilot of pilots) {
    const key = pilot.business.includes("-") ? '"' + pilot.business + '"' : pilot.business;
    const block = fotos.split(key + ": {")[1]?.split("\n  },")[0] ?? "";
    assert.ok(block, pilot.business + " deve ter fotografias próprias");
    const hero = block.match(/hero: "([^"]+)"/)?.[1];
    const sobre = block.match(/sobre: "([^"]+)"/)?.[1];
    const galleryMatch = block.match(/galeria: \[([^\]]+)\]/);
    const galleryIds = [...(galleryMatch?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((item) => item[1]);
    assert.ok(hero, pilot.business + " deve ter fotografia de hero");
    assert.ok(sobre, pilot.business + " deve ter fotografia de apresentação");
    assert.equal(galleryIds.length, 4, pilot.business + " deve ter quatro fotografias de galeria");
    idsUsados.push(hero, sobre, ...galleryIds);
  }
  assert.equal(idsUsados.length, 102, "17 atividades × 6 fotografias");
  assert.equal(new Set(idsUsados).size, idsUsados.length, "as fotografias não devem ser repetidas entre atividades");
  assert.ok(fotos.includes("images.pexels.com/photos/") && fotos.includes("images.unsplash.com/photo-"));
});


test("o roadmap documenta exatamente as 17 atividades sem duplicar setores", () => {
  const section = roadmap.split("## 5. Catálogo de setores e modelos implementados")[1]?.split("### Critério de prioridade")[0] ?? "";
  const rows = [...section.matchAll(/^\| ([^|]+) \x60([^\x60]+)\x60 \| \x60([^\x60]+)\x60[^|]*\| \x60([^\x60]+)\x60[^|]*\| Implementado \|$/gm)];
  const ids = rows.map((row) => row[2]);
  assert.equal(rows.length, 17, "o catálogo documentado deve ter 17 linhas de atividade");
  assert.equal(new Set(ids).size, 17, "cada atividade deve aparecer uma única vez");
  for (const pilot of pilots) {
    assert.ok(ids.includes(pilot.business), "falta a atividade " + pilot.business + " no roadmap");
  }
  assert.match(roadmap, /17 composições principais e 17 alternativas estruturais/);
});


test("todos os templates recebem uma composição mobile consistente e sem overflow", () => {
  const mobilePass = css.split("Mobile-first finishing pass — all template families and structural variants.")[1] ?? "";
  assert.ok(mobilePass.length > 1000, "falta a camada mobile-first global");
  assert.match(mobilePass, /\.site\[data-layout\] \.st-hero-in[\s\S]*?grid-template-columns: minmax\(0, 1fr\) !important/);
  assert.match(mobilePass, /\.site \.st-gal[\s\S]*?repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(mobilePass, /overflow-x: clip/);
  assert.match(mobilePass, /\.disp-toggle[\s\S]*?display: none !important/);
});

test("a informação legal da proposta fica discreta e recolhida por defeito", () => {
  const proposal = readFileSync("src/app/proposta/[token]/page.tsx", "utf8");
  assert.match(proposal, /className="prop-nota"/);
  assert.match(proposal, /<details>/);
  assert.match(proposal, /Ainda não foi publicado nem aprovado pelo negócio/);
  assert.doesNotMatch(proposal, /className="prop-aviso"/);
  assert.match(css, /\.prop-nota[\s\S]*?background: #f8fafb/);
});


test("os templates não mostram o aviso genérico de contactos e imagens ilustrativos", () => {
  assert.doesNotMatch(siteView, /Demonstração · contactos, dados e imagens meramente ilustrativos/);
  assert.match(siteView, /preview && !demo/);
  assert.match(siteView, /st-preview-label/);
});

test("a navegação mobile usa apenas a barra dedicada sem duplicar o menu desktop", () => {
  const mobileNav = css.split("Mobile navigation: keep a single, dedicated horizontal navigation row.")[1] ?? "";
  assert.match(mobileNav, /\.site \.st-nav\s*\{\s*display: none !important/);
  assert.match(mobileNav, /\.site \.st-nav-mobile\s*\{\s*display: flex !important/);
});



test("a navegação móvel é deslizada com toque, snap e foco visível", () => {
  const mobileInteraction = css.split("Últimos detalhes de interação para telemóveis compactos.")[1] ?? "";
  assert.ok(mobileInteraction.includes("scroll-snap-type: x proximity"));
  assert.ok(mobileInteraction.includes("overscroll-behavior-x: contain"));
  assert.ok(mobileInteraction.includes("a:focus-visible"));
  assert.ok(mobileInteraction.includes("outline: 2px solid var(--cor)"));
});

test("os botões do hero mantêm dimensões utilizáveis em ecrãs estreitos e a foto preenche a moldura", () => {
  const mobileInteraction = css.split("Últimos detalhes de interação para telemóveis compactos.")[1] ?? "";
  assert.ok(mobileInteraction.includes("grid-template-columns: repeat(2, minmax(0, 1fr))"));
  assert.ok(mobileInteraction.includes("@media (max-width: 380px)"));
  assert.ok(mobileInteraction.includes("grid-template-columns: minmax(0, 1fr)"));
  assert.ok(mobileInteraction.includes(".st-hero-arte-foto .st-hero-picture"));
  assert.ok(mobileInteraction.includes(".st-hero-arte-foto .st-hero-image"));
  assert.ok(mobileInteraction.includes("object-fit: cover"));
});
