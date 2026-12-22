import { readFileSync } from "node:fs";

const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const fotos = readFileSync("src/lib/fotos.ts", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");
const siteView = readFileSync("src/components/SiteView.tsx", "utf8");
const safeImage = readFileSync("src/components/SafeImage.tsx", "utf8");
const heroPhoto = readFileSync("src/components/HeroPhoto.tsx", "utf8");
const modelosPage = readFileSync("src/app/modelos/page.tsx", "utf8");
const galeriaFiltro = readFileSync("src/components/GaleriaFiltro.tsx", "utf8");
const estilosPorAtividade = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");
const miniatura = readFileSync("src/components/Miniatura.tsx", "utf8");
const layout = readFileSync("src/app/layout.tsx", "utf8");

const start = negocios.indexOf("export const NEGOCIOS");
const end = negocios.indexOf("export const getTipo", start);
const businessBlocks = [negocios.slice(start, end)];
for (let cursor = end; (cursor = negocios.indexOf("NEGOCIOS.push(", cursor)) !== -1;) {
  const closeCall = negocios.indexOf("\n);", cursor);
  const closeObject = negocios.indexOf("\n});", cursor);
  const close = closeCall === -1 ? closeObject : closeObject === -1 ? closeCall : Math.min(closeCall, closeObject);
  if (close === -1) throw new Error("Bloco NEGOCIOS.push sem fecho.");
  businessBlocks.push(negocios.slice(cursor, close));
  cursor = close + 3;
}
const businessSource = businessBlocks.join("\n");
const businessIds = [...new Set([...businessSource.matchAll(/id:\s*"([^"]+)"/g)].map((match) => match[1]))];

const stylesStart = negocios.indexOf("export const ESTILOS");
const stylesEnd = negocios.indexOf("] as const", stylesStart);
const styleIds = [...negocios.slice(stylesStart, stylesEnd).matchAll(/id:\s*"([^"]+)"/g)].map((match) => match[1]);

const imagesStart = fotos.indexOf("const IDS");
const imagesEnd = fotos.indexOf("\n};", imagesStart);
const imageSource = fotos.slice(imagesStart, imagesEnd);
const imageIds = [...imageSource.matchAll(/^\s{2}(?:"([^"]+)"|([a-z0-9_-]+)):\s*\{/gm)].map((match) => match[1] ?? match[2]);

const missingImages = businessIds.filter((id) => !imageIds.includes(id));
const missingContrast = styleIds.filter((id) => !css.includes(`.site[data-estilo="${id}"] { --hero-ink:`));
const brokenGalleryDefinitions = businessIds.filter((id) => {
  const match = imageSource.match(new RegExp(`(?:^|\\n)\\s{2}(?:"${id}"|${id}):\\s*\\{([\\s\\S]*?)\\n  \\},?`));
  if (!match) return true;
  const gallery = match[1].match(/galeria:\s*\[([^\]]+)\]/);
  return !gallery || (gallery[1].match(/"/g) ?? []).length !== 8;
});


const sectionData = (name) => {
  const newline = String.fromCharCode(10);
  const start = negocios.indexOf(`export const ${name}`);
  const end = negocios.indexOf(newline + "};", start);
  const initial = start >= 0 && end >= 0 ? negocios.slice(start, end) : "";
  const marker = `Object.assign(${name}, {`;
  const assigned = [];
  let cursor = 0;
  while ((cursor = negocios.indexOf(marker, cursor)) !== -1) {
    const bodyStart = cursor + marker.length;
    const bodyEnd = negocios.indexOf(newline + "});", bodyStart);
    if (bodyEnd === -1) throw new Error(`Bloco Object.assign(${name}) sem fecho.`);
    assigned.push(negocios.slice(bodyStart, bodyEnd));
    cursor = bodyEnd + 4;
  }
  return [initial, ...assigned].join(newline);
};
const vantagensSource = sectionData("VANTAGENS");
const passosSource = sectionData("PASSOS");
const hasBusinessKey = (source, id) => source.includes(`  ${id}: [`) || source.includes(`  "${id}": [`);
const missingBusinessContent = businessIds.filter((id) => !hasBusinessKey(vantagensSource, id) || !hasBusinessKey(passosSource, id));
if (missingBusinessContent.length) throw new Error(`Atividades sem vantagens ou passos próprios: ${missingBusinessContent.join(", ")}`);

if (!businessIds.length) throw new Error("Não foram encontrados tipos de negócio para auditar.");
if (missingImages.length) throw new Error(`Tipos sem fotografias configuradas: ${missingImages.join(", ")}`);
if (missingContrast.length) throw new Error(`Estilos sem tokens de contraste: ${missingContrast.join(", ")}`);
if (brokenGalleryDefinitions.length) throw new Error(`Galerias incompletas: ${brokenGalleryDefinitions.join(", ")}`);
const repeatedPhotography = businessIds.filter((id) => {
  const match = imageSource.match(new RegExp(`(?:^|\\n)\\s{2}(?:"${id}"|${id}):\\s*\\{([\\s\\S]*?)\\n  \\},?`));
  if (!match) return true;
  const assets = ["hero", "sobre"].map((key) => match[1].match(new RegExp(`${key}:\\s*"([^"]+)"`))?.[1]).filter(Boolean);
  const gallery = match[1].match(/galeria:\s*\[([^\]]+)\]/);
  if (gallery) assets.push(...[...gallery[1].matchAll(/"([^"]+)"/g)].map((item) => item[1]));
  return assets.length !== 6 || new Set(assets).size !== assets.length;
});
if (repeatedPhotography.length) throw new Error(`Fotografias repetidas ou incompletas nos modelos: ${repeatedPhotography.join(", ")}`);

const allPhotography = [...imageSource.matchAll(/(?:hero|sobre):\s*"([^"]+)"|galeria:\s*\[([^\]]+)\]/g)].flatMap((match) =>
  match[1] ? [match[1]] : [...match[2].matchAll(/"([^"]+)"/g)].map((item) => item[1])
);
if (new Set(allPhotography).size !== allPhotography.length) throw new Error("Uma fotografia está a ser reutilizada entre atividades diferentes.");


if (!safeImage.includes("FALLBACK_IMAGE") || !safeImage.includes("dataset.fallback")) {
  throw new Error("As imagens de galeria e sobre não têm fallback visual quando falham.");
}
const missingPhotoTreatments = styleIds.filter((id) => !css.includes(`.site[data-estilo="${id}"]`));
if (missingPhotoTreatments.length) throw new Error(`Estilos sem regras visuais próprias: ${missingPhotoTreatments.join(", ")}`);

if (!siteView.includes("st-serv-${estilo}") || !siteView.includes("st-passos-${estilo}") || !siteView.includes("st-vant-${estilo}")) {
  throw new Error("As secções não recebem os modificadores de composição do estilo selecionado.");
}
const missingLayouts = styleIds.filter((id) =>
  !css.includes(`.site[data-estilo="${id}"] .st-serv`) ||
  !css.includes(`.site[data-estilo="${id}"] .st-passos`)
);
if (missingLayouts.length) throw new Error(`Estilos sem composição própria de serviços/etapas: ${missingLayouts.join(", ")}`);
if (!css.includes("--bakery-paper:#fffaf2") || !css.includes("color:#70594b")) {
  throw new Error("A Pastelaria perdeu o contraste de texto sobre o fundo claro.");
}
if (!css.includes('.site[data-layout="catalog"] .st-btn { background:#6d28d9;') || !css.includes("color:#fff;")) {
  throw new Error("O CTA de Vendas Diretas perdeu o contraste do botão.");
}
if (!css.includes('.site[data-layout="catalog"] .st-hero .st-hero-txt > p') || !css.includes('color:#5d5273 !important')) {
  throw new Error("O hero claro de Vendas Diretas não garante contraste no texto quando tem fotografia.");
}
if (!css.includes("@media (max-width: 640px)") || !css.includes(".site[data-estilo] .st-passos { grid-template-columns:minmax(0,1fr);")) {
  throw new Error("As composições não têm regras de adaptação para telemóvel.");
}
if (!css.includes(".st-hero.st-foto-falhou .st-hero-arte svg { display:block !important; }")) {
  throw new Error("O hero não recupera a ilustração quando a fotografia falha.");
}
if (!heroPhoto.includes('fetchPriority="high"') || !layout.includes('href="https://images.pexels.com"')) {
  throw new Error("Falta prioridade de carregamento do hero ou preconnect às fotografias Pexels.");
}
if (!heroPhoto.includes('media="(max-width: 719px)"') || !siteView.includes("mobileSrc={heroM}")) {
  throw new Error("O hero não usa uma fonte de imagem otimizada para telemóvel.");
}
if (!siteView.includes("--hero-foto") || !siteView.includes("--hero-foto-m")) {
  throw new Error("As imagens desktop/mobile do hero não estão ligadas aos estilos que usam background-image.");
}

const framedHeroStyles = ["elegante", "vidro", "minimal", "pop"];
if (!siteView.includes('heroEmMoldura && heroUrl ? <HeroPhoto src={heroUrl} mobileSrc={heroM} />')) {
  throw new Error("Os estilos com fotografia em moldura não renderizam diretamente a imagem do hero.");
}
if (!css.includes(".site .st-hero .st-hero-arte-foto .st-hero-image") ||
    !css.includes("border: 0 !important;") ||
    !css.includes("-webkit-text-fill-color: #202a35 !important;")) {
  throw new Error("Falta garantir a apresentação da fotografia e o contraste dos cartões.");
}
for (const id of framedHeroStyles) {
  if (!css.includes(`.site[data-estilo="${id}"] .st-hero-arte-foto`)) {
    throw new Error(`O estilo ${id} não tem tratamento para a fotografia em moldura.`);
  }
}

if (!siteView.includes('<details className="st-mobile-menu">') ||
    !siteView.includes('<summary aria-label="Abrir ou fechar navegação"') ||
    !siteView.includes('aria-label="Navegação do website"') ||
    siteView.includes('className="st-nav-mobile"')) {
  throw new Error("O cabeçalho mobile deve usar um menu acessível, sem a antiga faixa de âncoras.");
}
if (!css.includes(".site .st-mobile-menu-panel") ||
    !css.includes(".site .st-mobile-menu-link:focus-visible") ||
    !css.includes(".site .st-mobile-menu[open]")) {
  throw new Error("O menu mobile não tem painel, foco visível ou estado aberto.");
}

const familyStart = negocios.indexOf("export const FAMILIA_TEMPLATE");
const familyEnd = negocios.indexOf("\n};", familyStart);
const familySource = familyStart >= 0 && familyEnd >= 0 ? negocios.slice(familyStart, familyEnd) : "";
const missingFamilies = businessIds.filter((id) => !familySource.includes(id + ":") && !familySource.includes("\"" + id + "\":"));
if (missingFamilies.length) throw new Error(`Atividades sem família de layout: ${missingFamilies.join(", ")}`);

const curatedStart = negocios.indexOf("export const MODELOS_RECOMENDADOS");
const curatedEnd = negocios.indexOf("\n};", curatedStart);
const curatedSource = curatedStart >= 0 && curatedEnd >= 0 ? negocios.slice(curatedStart, curatedEnd) : "";
const curatedEntries = [...curatedSource.matchAll(/^\s+("[^"]+"|[a-z-]+): \[([^\]]+)\],?$/gm)];
const curatedCount = curatedEntries.reduce((total, [, , styles]) => total + [...styles.matchAll(/"[^"]+"/g)].length, 0);
const curatedUnknownStyles = curatedEntries.flatMap(([, , styles]) =>
  [...styles.matchAll(/"([^"]+)"/g)].map(([, style]) => style).filter((style) => !styleIds.includes(style))
);
if (curatedUnknownStyles.length) {
  throw new Error(`A curadoria referencia estilos inexistentes: ${[...new Set(curatedUnknownStyles)].join(", ")}.`);
}
if (curatedEntries.length !== businessIds.length || curatedEntries.some(([, , styles]) => [...styles.matchAll(/"[^"]+"/g)].length !== 4)) {
  throw new Error("A curadoria deve definir exatamente quatro modelos para cada atividade.");
}
if (!negocios.includes("export const ESTILOS_RECOMENDADOS") ||
    !modelosPage.includes("NEGOCIOS.map") ||
    !modelosPage.includes("MODELOS_RECOMENDADOS[negocio.id]") ||
    !modelosPage.includes("ESTILOS_RECOMENDADOS") ||
    !modelosPage.includes("Math.random()") ||
    !modelosPage.includes('dynamic = "force-dynamic"') ||
    !estilosPorAtividade.includes("modelosPorAtividade[tipo.id]") ||
    !estilosPorAtividade.includes('estiloComparacao === "recomendado" ? ids[0] : estiloComparacao') ||
    !estilosPorAtividade.includes("Miniatura tipoId={tipo.id} estilo={estilo.id}") ||
    modelosPage.includes("<GaleriaFiltro")) {
  throw new Error("A galeria deve mostrar uma única proposta aleatória por atividade.");
}
if (curatedCount !== 68) {
  throw new Error(`A galeria curada deve conter 68 modelos; encontrados: ${curatedCount}.`);
}
const totalTemplateCombinations = curatedCount;

if (modelosPage.includes("<GaleriaFiltro") || !modelosPage.includes("<EstilosPorAtividade")) {
  throw new Error("A página de modelos não está a respeitar a navegação agrupada por atividade.");
}
if (!galeriaFiltro.includes('type="search"') || !galeriaFiltro.includes("aria-pressed") ||
    !galeriaFiltro.includes("modelos-vazio") || !galeriaFiltro.includes("data-busca")) {
  throw new Error("A galeria de modelos perdeu pesquisa acessível, filtros ou estado vazio.");
}
if (!estilosPorAtividade.includes("modelosPorAtividade[tipo.id]") ||
    !estilosPorAtividade.includes("aria-labelledby") ||
    !estilosPorAtividade.includes('type="search"') ||
    !estilosPorAtividade.includes('aria-live="polite"') ||
    !estilosPorAtividade.includes("modelos-negocios-grelha") ||
    !estilosPorAtividade.includes("modelos-negocio-destaque") ||
    !css.includes(".modelos-negocio-preview .mini-thumb") ||
    !css.includes(".barra-compra .estilos-sel") ||
    false) {
  throw new Error("A vitrine de negócios perdeu acessibilidade, pesquisa ou pré-visualização individual.");
}

const sectionClasses = ["st-sec-vantagens", "st-sec-servicos", "st-sec-como", "st-sec-sobre", "st-sec-galeria", "st-sec-faq", "st-sec-cta", "st-sec-contacto"];
if (!siteView.includes("st-layout-${estilo}") || !siteView.includes("data-familia={familiaTemplate}")) throw new Error("A raiz do site não recebe a direção editorial do estilo e do setor.");
for (const className of sectionClasses) {
  if (!siteView.includes(className)) throw new Error(`A secção ${className} não tem identificador para composição editorial.`);
}
const orderBlock = siteView.match(/const ordemSecoes: Record<string, \(keyof typeof secoes\)\[]> = \{([\s\S]*?)\n  \};/);
if (!orderBlock || !siteView.includes("ordemAtiva.map") || !siteView.includes("ordemAtiva.filter")) throw new Error("Falta a composição editorial renderizada na ordem do DOM.");
const parsedOrders = [...orderBlock[1].matchAll(/^\s+([a-z]+): \[([^\]]+)\],?$/gm)];
if (parsedOrders.length !== styleIds.length) throw new Error("A ordem editorial não está definida para todos os estilos.");
const normalizedOrders = parsedOrders.map(([, id, items]) => {
  const keys = [...items.matchAll(/"([a-z]+)"/g)].map(([, key]) => key);
  if (keys.length !== 9 || new Set(keys).size !== 9) throw new Error(`Ordem editorial inválida no estilo ${id}.`);
  return keys.join(",");
});
if (new Set(normalizedOrders).size !== styleIds.length) throw new Error("Existem estilos com percursos editoriais repetidos.");
if (!/id="sobre" className="st-sec st-sec-sobre"/.test(siteView)) throw new Error("A secção Sobre não pode ser reordenada no fluxo editorial.");
if (!siteView.includes("const ordemPorFamilia: Record<string") || !siteView.includes("FAMILIA_TEMPLATE") || !negocios.includes("export const FAMILIA_TEMPLATE") || !siteView.includes("const navItens = ordemAtiva.filter") || !siteView.includes("navItens.map((secao)")) {
  throw new Error("A navegação não acompanha a sequência editorial de cada estilo.");
}
const pesosTipograficos = [
  "@fontsource/fraunces/latin-400.css",
  "@fontsource/fraunces/latin-500.css",
  "@fontsource/sora/latin-700.css",
  "@fontsource/inter-tight/latin-700.css",
  "@fontsource/archivo/latin-700.css",
];
const pesosEmFalta = pesosTipograficos.filter((font) => !layout.includes(font));
if (pesosEmFalta.length) throw new Error(`Pesos tipográficos em falta: ${pesosEmFalta.join(", ")}`);

const blocksForSelector = (selector) => {
  const blocks = [];
  let cursor = 0;
  while ((cursor = css.indexOf(selector, cursor)) !== -1) {
    const open = css.indexOf("{", cursor);
    const close = css.indexOf("}", open);
    if (open === -1 || close === -1) break;
    blocks.push(css.slice(open + 1, close));
    cursor = close + 1;
  }
  return blocks;
};
const contrastTokens = (style) => {
  const tokens = {};
  const blocks = [...blocksForSelector(".site {"), ...blocksForSelector(`.site[data-estilo="${style}"] {`)];
  for (const block of blocks) {
    for (const match of block.matchAll(/--(bg|txt|mut|alt1|alt2|card)\s*:\s*([^;]+);/gi)) {
      tokens[`--${match[1]}`] = match[2];
    }
  }
  return tokens;
};
const luminance = (hex) => {
  let value = hex.slice(1);
  if (value.length === 3) value = value.split("").map((part) => part + part).join("");
  const channels = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};
const isHex = (value) => /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(value ?? "");
const contraste = (foreground, background) => {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};
const falhasContraste = styleIds.flatMap((id) => {
  const tokens = contrastTokens(id);
  if (!tokens["--bg"] || !tokens["--txt"] || !tokens["--mut"]) return [`${id}: faltam tokens de cor para verificar contraste`];
  const surfaces = ["--bg", "--alt1", "--alt2", "--card"].filter((key) => isHex(tokens[key]));
  return surfaces.flatMap((surface) => ["--txt", "--mut"].filter((textToken) =>
    contraste(tokens[textToken], tokens[surface]) < 4.5
  ).map((textToken) => `${id}: ${textToken} sobre ${surface}`));
});
if (falhasContraste.length) throw new Error(`Contraste inferior a WCAG AA: ${falhasContraste.join(", ")}`);


const missingPhotoFinishes = styleIds.filter((id) =>
  !css.includes(`.site[data-estilo="${id}"] .st-ilus {`) ||
  !css.includes(`.site[data-estilo="${id}"] .st-gi {`)
);
if (missingPhotoFinishes.length) {
  throw new Error(`Acabamento fotográfico específico em falta: ${missingPhotoFinishes.join(", ")}`);
}


const heroSurfaceByStyle = {
  moderno: "#081827",
  elegante: "#fbf8f3",
  ousado: "#05080d",
  vidro: "#070914",
  minimal: "#ffffff",
  pop: "#fffbf0",
  editorial: "#f7f3eb",
  natureza: "#315b45",
  industrial: "#171d20",
  luxo: "#10100f",
  organico: "#10291d",
};
const heroContrastTokens = (style) => {
  const tokens = {};
  for (const block of blocksForSelector(`.site[data-estilo="${style}"] {`)) {
    for (const match of block.matchAll(/--(hero-ink|hero-muted)\s*:\s*([^;]+);/gi)) tokens[`--${match[1]}`] = match[2].trim();
  }
  return tokens;
};
const heroContrastFailures = styleIds.flatMap((id) => {
  const tokens = heroContrastTokens(id);
  const surface = heroSurfaceByStyle[id];
  return ["--hero-ink", "--hero-muted"].filter((key) => !isHex(tokens[key]) || contraste(tokens[key], surface) < 4.5)
    .map((key) => `${id}: ${key} sobre o fundo do hero`);
});
if (heroContrastFailures.length) throw new Error(`Contraste insuficiente no hero: ${heroContrastFailures.join(", ")}`);

const fontesPersonalizadas = ["Public Sans", "Bricolage Grotesque", "Fraunces", "Space Grotesk", "Inter Tight", "Archivo", "Sora"];
const fontesSemCarregamento = fontesPersonalizadas.filter((font) => css.includes(`"${font}"`) && !layout.includes(`@fontsource/${font.toLowerCase().replaceAll(" ", "-")}/`));
if (fontesSemCarregamento.length) throw new Error(`Fontes usadas no CSS mas não carregadas: ${fontesSemCarregamento.join(", ")}`);
if (css.includes('"DM Sans"')) throw new Error("Foi encontrada uma fonte sem carregamento: DM Sans.");

console.log(`Auditoria aprovada: ${businessIds.length} atividades, ${styleIds.length} estilos disponíveis, ${totalTemplateCombinations} modelos curados, galerias com 4 imagens, navegação e fontes validadas.`);


const responsiveFinishes = [
  ".site .st-sec h2",
  ".site .st-gi .st-foto",
  ".site .st-hero h1",
  ".site .st-nav-mobile a",
  "env(safe-area-inset-bottom)",
  "@media (max-width: 380px)",
  "overflow-wrap: anywhere",
];
const missingResponsiveFinishes = responsiveFinishes.filter((rule) => !css.includes(rule));
if (missingResponsiveFinishes.length) {
  throw new Error(`Acabamento responsivo incompleto: ${missingResponsiveFinishes.join(", ")}`);
}
if (!css.includes("min-height: 44px") || !css.includes("min-height: 48px")) {
  throw new Error("Os alvos táteis da navegação e dos botões não respeitam dimensões mínimas.");
}


const mobileNavBlock = css.slice(css.lastIndexOf("/* Mobile navigation refinement"));
const mobileNavChecks = [
  [".site .st-nav {", "display: none !important"],
  [".site .st-nav-mobile {", "min-height: 44px"],
  [".site .st-topo-in {", "flex-wrap: nowrap"],
  [".site .st-hero-in {", "padding-bottom: 82px"],
];
for (const [selector, expected] of mobileNavChecks) {
  const start = mobileNavBlock.indexOf(selector);
  const end = start < 0 ? -1 : mobileNavBlock.indexOf("}", start);
  if (start < 0 || end < 0 || !mobileNavBlock.slice(start, end).includes(expected)) {
    throw new Error(`Refinamento mobile em falta: ${selector} / ${expected}`);
  }
}
if (!siteView.includes('<details className="st-mobile-menu">') ||
    !siteView.includes('aria-label="Navegação do website"')) {
  throw new Error("O menu mobile dedicado não está presente ou não é acessível.");
}


const professionalPresentationChecks = [
  [modelosPage.includes("<EstilosPorAtividade") && estilosPorAtividade.includes('className="modelos-negocio-preview"'), "Galeria sem pré-visualizações individuais por negócio."],
  [!estilosPorAtividade.includes('className="cart-browser-bar"'), "A galeria ainda apresenta molduras artificiais de browser nos estilos."],
  [estilosPorAtividade.includes('className="modelos-negocio-preview"'), "Vitrine sem área de pré-visualização por negócio."],
  [css.includes(".site .st-hero.st-com-foto > .st-foto.st-kb"), "Fotografia de hero sem composição mobile dedicada."],
  [css.includes("object-position: center 45%"), "Enquadramento mobile das fotografias de hero em falta."],
  [miniatura.includes('className="mini-thumb"'), "Miniaturas não usam o modo de pré-visualização adaptado ao cartão."],
  [siteView.includes('data-thumb={thumb ? "true" : undefined}'), "SiteView não identifica a composição de miniatura."],
  [css.includes(".mini-thumb .mini-in") && css.includes("zoom: 1 !important"), "Miniaturas continuam a ser reduzidas em vez de refluírem ao cartão."],
  [css.includes("@container site-thumb (max-width: 250px)"), "Miniaturas estreitas não têm composição própria."],
];
const failedPresentationChecks = professionalPresentationChecks.filter(([ok]) => !ok).map(([, message]) => message);
if (failedPresentationChecks.length) {
  throw new Error(`Apresentação profissional incompleta: ${failedPresentationChecks.join(" ")}`);
}


const heroCompositionStyles = ["moderno", "elegante", "ousado", "vidro", "minimal", "pop", "editorial", "natureza", "industrial", "luxo", "organico"];
const expandedFramedHeroStyles = ["moderno", "elegante", "vidro", "minimal", "pop", "editorial", "industrial", "luxo"];
if (!siteView.includes('className={`st-hero st-hero-${estilo}${heroUrl ? " st-com-foto" : ""}`}')) {
  throw new Error("O hero não recebe uma classe de composição específica por estilo.");
}
const missingHeroCompositions = heroCompositionStyles.filter((id) =>
  !css.includes(`.site[data-estilo="${id}"] .st-hero`)
);
if (missingHeroCompositions.length) {
  throw new Error(`Direção de arte do hero em falta: ${missingHeroCompositions.join(", ")}`);
}
if (!siteView.includes('"moderno", "elegante", "vidro", "minimal", "pop", "editorial", "industrial", "luxo", "organico"')) {
  throw new Error("A seleção de fotografia em moldura não cobre os modelos editoriais.");
}
if (!css.includes(".st-hero-arte-foto .st-hero-picture") || !css.includes(".st-hero-arte-foto .st-hero-image")) {
  throw new Error("As fotografias dos heróis em moldura não preenchem o enquadramento.");
}
for (const id of expandedFramedHeroStyles) {
  if (!css.includes(`.site[data-estilo="${id}"] .st-hero-arte-foto`)) {
    throw new Error(`O estilo ${id} não tem enquadramento fotográfico próprio.`);
  }
}


const sectionCompositionByStyle = {
  moderno: [".site[data-estilo=\"moderno\"] .st-vant", ".site[data-estilo=\"moderno\"] .st-gal"],
  elegante: [".site[data-estilo=\"elegante\"] .st-servico", ".site[data-estilo=\"elegante\"] .st-gal"],
  ousado: [".site[data-estilo=\"ousado\"] .st-card", ".site[data-estilo=\"ousado\"] .st-gi1"],
  vidro: [".site[data-estilo=\"vidro\"] .st-gal", ".site[data-estilo=\"vidro\"] .st-serv"],
  minimal: [".site[data-estilo=\"minimal\"] .st-vant", ".site[data-estilo=\"minimal\"] .st-gal"],
  pop: [".site[data-estilo=\"pop\"] .st-card", ".site[data-estilo=\"pop\"] .st-gal"],
  editorial: [".site[data-estilo=\"editorial\"] .st-gal", ".site[data-estilo=\"editorial\"] .st-gi1"],
  natureza: [".site[data-estilo=\"natureza\"] .st-servico", ".site[data-estilo=\"natureza\"] .st-gi"],
  industrial: [".site[data-estilo=\"industrial\"] .st-servico", ".site[data-estilo=\"industrial\"] .st-gi"],
  luxo: [".site[data-estilo=\"luxo\"] .st-gi1", ".site[data-estilo=\"luxo\"] .st-servico"],
  organico: [".site[data-estilo=\"organico\"] .st-gal", ".site[data-estilo=\"organico\"] .st-serv"],
};
const missingSectionCompositions = Object.entries(sectionCompositionByStyle).flatMap(([style, selectors]) =>
  selectors.filter((selector) => !css.includes(selector)).map((selector) => `${style}: ${selector}`)
);
if (missingSectionCompositions.length) {
  throw new Error(`Composição própria das secções em falta: ${missingSectionCompositions.join(", ")}`);
}
if (!siteView.includes('const ordemSecoes: Record<string, (keyof typeof secoes)[]>')) {
  throw new Error("A sequência de secções não está definida por estilo.");
}


if (!css.includes(".site .st-hero-arte-foto {") ||
    !css.includes("background:linear-gradient(145deg,color-mix(in srgb,var(--cor)") ||
    !css.includes("@media (prefers-reduced-motion:reduce)") ||
    !css.includes(".site .st-hero-arte-foto .st-hero-picture")) {
  throw new Error("As molduras fotográficas não têm fallback ou suporte para movimento reduzido.");
}
const sectionOrderBlock = siteView.slice(
  siteView.indexOf("const ordemSecoes:"),
  siteView.indexOf("const ordemPorFamilia:"),
);
const orderMatches = [...sectionOrderBlock.matchAll(/^\s{4}(moderno|elegante|ousado|vidro|minimal|pop|editorial|natureza|industrial|luxo|organico): \[(.*?)\],?$/gm)];
if (orderMatches.length !== 11 || new Set(orderMatches.map((match) => match[2])).size !== 11) {
  throw new Error("Os dez estilos não têm sequências de secções distintas.");
}

const contrastFinishChecks = [
  [".site .st-sec .st-eyebrow", "color: var(--txt) !important"],
  [".site .st-card p", "color: var(--mut) !important"],
  [".site .st-servico p", "opacity: 1 !important"],
  [".site .st-passos p", "color: var(--mut) !important"],
  [".site .st-faq p", "opacity: 1 !important"],
  [".site .st-chip", "color: var(--txt)"],
  [".site .st-passo-n", "background: var(--txt)"],
  [".site .st-cta p", "opacity: 1"],
];
const missingContrastFinishes = contrastFinishChecks.filter(([selector, declaration]) => {
  const start = css.lastIndexOf(selector);
  if (start < 0) return true;
  const end = css.indexOf("}", start);
  return end < 0 || !css.slice(start, end).includes(declaration);
});
if (missingContrastFinishes.length) {
  throw new Error(`Acabamento de contraste tipográfico em falta: ${missingContrastFinishes.map(([selector]) => selector).join(", ")}`);
}


const galleryFinishChecks = [
  [css.includes(".galeria .cart-neg:focus-visible"), "Os cartões da galeria não têm foco de teclado visível."],
  [css.includes(".galeria .cart-preview {") && css.includes("aspect-ratio: 16 / 10;"), "A pré-visualização da galeria não tem proporção estável."],
  [css.includes(".galeria .cart-info {") && css.includes("flex-direction: column;"), "A informação dos cartões não usa alinhamento vertical consistente."],
  [css.includes(".modelos-estilo-card:focus-visible"), "Os cartões do comparador não têm foco de teclado visível."],
  [css.includes("@media (prefers-reduced-motion: reduce)") && css.includes(".galeria .cart-neg"), "A galeria não respeita a preferência por movimento reduzido."],
];
const missingGalleryFinishes = galleryFinishChecks.filter(([ok]) => !ok).map(([, message]) => message);
if (missingGalleryFinishes.length) {
  throw new Error(`Polimento da galeria incompleto: ${missingGalleryFinishes.join(" ")}`);
}


const tabletNavigationChecks = [
  [css.includes("@media (min-width: 720px) and (max-width: 899px)"), "Falta um breakpoint próprio para navegação em tablets."],
  [css.includes("@media (min-width: 720px) and (max-width: 899px)") && css.slice(css.lastIndexOf("@media (min-width: 720px) and (max-width: 899px)")).includes(".site .st-nav {\n    display: none !important;"), "A navegação desktop não é ocultada no breakpoint tablet."],
  [css.includes("@media (min-width: 720px) and (max-width: 899px)") && css.slice(css.lastIndexOf("@media (min-width: 720px) and (max-width: 899px)")).includes(".site .st-nav-mobile {\n    display: flex;"), "A navegação compacta não é ativada em tablets."],
  [css.includes("overscroll-behavior-x: contain;") && css.includes(".site .st-nav-mobile::-webkit-scrollbar"), "A navegação horizontal não tem scroll controlado."],
];
const missingTabletNavigation = tabletNavigationChecks.filter(([ok]) => !ok).map(([, message]) => message);
if (missingTabletNavigation.length) {
  throw new Error(`Navegação tablet incompleta: ${missingTabletNavigation.join(" ")}`);
}


const pilotLayouts = [
  ["canalizador", "moderno", "conversion", "Assistência imediata"],
  ["fotografia", "luxo", "editorial", "Portefólio editorial"],
  ["construcao", "elegante", "classic", "Obra de confiança"],
  ["mecanico", "moderno", "workshop", "Oficina de confiança"],
  ["eletricista", "minimal", "technical", "Instalação inteligente"],
  ["limpezas", "minimal", "care", "Limpeza com cuidado"],
  ["cabeleireiro", "elegante", "salon", "Atelier de cabelo"],
  ["barbearia", "luxo", "barber", "Barbearia urbana"],
  ["estetica", "elegante", "studio", "Estúdio de beleza"],
  ["restaurante", "luxo", "dining", "Mesa com identidade"],
  ["imobiliaria", "elegante", "property", "Imóveis em destaque"],
  ["pintor", "minimal", "craft", "Pintura e acabamentos"],
  ["jardinagem", "elegante", "landscape", "Jardins com vida"],
  ["lavandaria", "minimal", "laundry", "Lavandaria simples"],
  ["personal", "moderno", "fitness", "Treino à medida"],
  ["pastelaria", "elegante", "bakery", "Pastelaria artesanal"],
  ["vendas-diretas", "moderno", "catalog", "Catálogo pessoal"],
];
if (!negocios.includes("export const MODELOS_DESTAQUE") || !siteView.includes("data-layout={layoutModelo}")) {
  throw new Error("Os modelos-piloto não estão ligados ao renderer principal.");
}
for (const [business, style, layoutId, label] of pilotLayouts) {
  const entry = new RegExp(`(?:"${business}"|${business}):\\s*\\{[\\s\\S]*?estilo: "${style}"[\\s\\S]*?layout: "${layoutId}"[\\s\\S]*?nome: "${label}"`);
  if (!entry.test(negocios)) throw new Error(`Modelo-piloto em falta ou incompleto: ${label}.`);
  if (!css.includes(`.site[data-layout="${layoutId}"] .st-hero`)) {
    throw new Error(`Composição visual em falta para o modelo ${label}.`);
  }
}
const secondaryLayouts = [
  "laundry-editorial", "workshop-clean", "dining-bistro", "build-showcase",
  "electric-grid", "clean-air", "barber-club", "property-listing", "garden-studio",
  "plumbing-calm", "photo-contact-sheet", "salon-noir", "beauty-gallery",
  "fitness-coach", "bakery-counter", "painter-studio", "direct-edit",
];
const tabletStyles = css.slice(css.indexOf("@media (max-width:899px)"));
const mobileStyles = css.slice(css.indexOf("@media (max-width:480px)"));
const layoutOrders = siteView.slice(
  siteView.indexOf("const ordemPorLayout:"),
  siteView.indexOf("const ordemAtiva"),
);
for (const layoutId of secondaryLayouts) {
  if (!css.includes(`.site[data-layout="${layoutId}"] .st-hero`)) {
    throw new Error(`Direção visual desktop em falta: ${layoutId}.`);
  }
  if (!tabletStyles.includes(`data-layout="${layoutId}"`)) {
    throw new Error(`Adaptação tablet em falta: ${layoutId}.`);
  }
  if (!mobileStyles.includes(`data-layout="${layoutId}"`)) {
    throw new Error(`Adaptação mobile em falta: ${layoutId}.`);
  }
  const order = layoutOrders.split('"' + layoutId + '": [')[1]?.split("]")[0] ?? "";
  const sections = [...order.matchAll(/"([^"]+)"/g)].map((item) => item[1]);
  if (sections.length !== 9 || new Set(sections).size !== 9 ||
      sections.slice(-3).join(",") !== "cta,contacto,rodape") {
    throw new Error(`Sequência de secções incompleta ou repetida: ${layoutId}.`);
  }
}

if (!siteView.includes("ordemPorLayout[layoutModelo]") ||
    !estilosPorAtividade.includes("getModeloDestaque") ||
    !estilosPorAtividade.includes("getModeloDestaque(tipo.id, estilo.id)")) {
  throw new Error("Os modelos-piloto não estão ligados à galeria, ao comparador e à ordem das secções.");
}
