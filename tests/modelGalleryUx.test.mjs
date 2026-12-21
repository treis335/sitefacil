import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelos/page.tsx", "utf8");
const modeloPage = readFileSync("src/app/modelo/[tipo]/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const comparador = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");
const topo = readFileSync("src/components/Topo.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");
const siteView = readFileSync("src/components/SiteView.tsx", "utf8");
const layout = readFileSync("src/app/layout.tsx", "utf8");
const voltarTopo = readFileSync("src/components/VoltarTopo.tsx", "utf8");

test("a galeria apresenta uma única proposta aleatória por negócio", () => {
  assert.match(page, /dynamic = "force-dynamic"/);
  assert.match(page, /Math\.random\(\)/);
  assert.match(page, /modelosVariaveis/);
  assert.match(comparador, /modelos-negocio-destaque/);
  assert.match(comparador, /Ver modelos/);
  assert.match(comparador, /Miniatura tipoId=\{tipo\.id\} estilo=\{estilo\.id\}/);
  assert.doesNotMatch(comparador, /estilosDoTipo\.map|modelos-negocio-estilos/);
});

test("a pesquisa continua a filtrar negócios por nome, sinónimos e serviços", () => {
  assert.match(comparador, /const ALIASES_PESQUISA: Record<string, string\[\]> =/);
  assert.match(comparador, /mecanico: \["oficina", "automóvel"/);
  assert.match(comparador, /canalizador: \["canalização", "canos"/);
  assert.match(comparador, /tipo\.termos \?\? \[\]/);
  assert.match(comparador, /correspondePesquisa\(tipo, pesquisa\)/);
  assert.match(comparador, /type="search"/);
  assert.match(comparador, /aria-live="polite"/);
});

test("a curadoria mantém quatro estilos disponíveis para cada negócio", () => {
  const start = negocios.indexOf("export const MODELOS_RECOMENDADOS");
  const end = negocios.indexOf("\n};", start);
  const mapping = negocios.slice(start, end);
  const entries = [...mapping.matchAll(/^\s+("[^"]+"|[a-z-]+): \[([^\]]+)\],?$/gm)];
  assert.equal(entries.length, 17);
  for (const [, , styles] of entries) assert.equal([...styles.matchAll(/"[^"]+"/g)].length, 4);
});

test("a página individual apresenta todos os estilos numa faixa horizontal inferior", () => {
  assert.match(modeloPage, /ESTILOS\.map/);
  assert.match(modeloPage, /Todos os estilos disponíveis/);
  assert.doesNotMatch(modeloPage, /estilos-extra|Explorar mais/);
  assert.match(css, /\.barra-compra \.estilos-sel[\s\S]*?overflow-x:auto/);
  assert.match(css, /\.barra-compra \{ position:sticky; bottom:0/);
  assert.match(modeloPage, /className="modelo-pagina"/);
  assert.match(css, /\.modelo-pagina \{ min-height:100vh; padding-bottom:/);
  assert.match(css, /\.barra-compra \{ position:fixed; left:0; right:0; bottom:0/);
});

test("o cabeçalho mobile utiliza um menu hambúrguer acessível", () => {
  assert.match(topo, /topo-mobile-menu/);
  assert.match(topo, /aria-label="Abrir menu de navegação"/);
  assert.match(topo, /Navegação móvel/);
  assert.match(css, /\.topo-mobile-menu summary/);
  assert.match(css, /@media \(max-width: 760px\)/);
});

test("a vitrine tem miniaturas maiores, sem moldura artificial de browser", () => {
  assert.match(comparador, /modelos-negocio-preview/);
  assert.match(css, /\.modelos-negocio-preview \.mini-thumb/);
  assert.match(css, /\.modelos-negocio-preview \.mini-in/);
  assert.doesNotMatch(comparador, /cart-browser-bar/);
});


test("a barra fixa respeita a safe area sem duplicar o espaço inferior", () => {
  assert.match(css, /\.barra-compra \{ position:fixed; left:0; right:0; bottom:0/);
  assert.match(css, /\.barra-compra \{ padding-bottom:env\(safe-area-inset-bottom\); \}/);
  assert.match(css, /\.barra-compra \.barra-in \{ width:100%; padding:8px 14px 8px;/);
  assert.doesNotMatch(css, /padding:8px 14px calc\(8px \+ env\(safe-area-inset-bottom\)\)/);
});


test("o cabeçalho mobile usa um menu real e elimina a falsa faixa de âncoras", () => {
  assert.match(siteView, /<details className="st-mobile-menu">/);
  assert.match(siteView, /<summary aria-label="Abrir ou fechar navegação"/);
  assert.doesNotMatch(siteView, /onClick/);
  assert.doesNotMatch(siteView, /MouseEvent<HTMLAnchorElement>/);
  assert.match(siteView, /st-mobile-menu-panel/);
  assert.match(siteView, /navItens\.map/);
  assert.match(siteView, /t=\{thumb\} className="st-mobile-menu-link" href=\{item\.href\}/);
  assert.doesNotMatch(siteView, /st-mobile-menu-link" href=\{L\(item\.href\)\}/);
  assert.doesNotMatch(siteView, /className="st-nav-mobile"/);
  assert.match(css, /\.site \.st-mobile-menu-panel/);
  assert.match(css, /\.site \.st-topo \{\s*position:relative;\s*z-index:100/);
  assert.match(css, /max-height:min\(70vh,520px\)/);
  assert.match(css, /\.site \.st-mobile-menu\[open\]/);
});


test("cada website usa um hero mobile independente do hero desktop", () => {
  assert.match(siteView, /className=\{\`st-mobile-hero st-mobile-hero-\$\{familiaTemplate\}/);
  assert.match(siteView, /st-mobile-hero-visual-cover/);
  assert.match(siteView, /st-mobile-hero-overlay/);
  assert.match(siteView, /st-mobile-hero-actions/);
  assert.match(css, /\.site:not\(\[data-thumb="true"\]\) \.st-hero \{ display:none !important/);
  assert.match(css, /\.site \.st-mobile-hero \{\s*display:flex/);
  assert.match(css, /st-mobile-hero-beleza/);
  assert.match(css, /st-mobile-hero-hospitalidade/);
  assert.match(css, /st-mobile-hero-portfolio/);
  assert.match(css, /st-mobile-hero-imobiliario/);
});


test("as famílias de negócio têm direção de arte mobile distinta", () => {
  for (const family of ["tecnico", "servicos", "beleza", "hospitalidade", "portfolio", "imobiliario", "consultoria"]) {
    assert.ok(css.includes(`.site .st-mobile-hero-${family}`), `falta direção mobile para ${family}`);
  }
  assert.match(css, /\.st-mobile-hero-tecnico \{ background:#101a24/);
  assert.match(css, /\.st-mobile-hero-beleza \{ background:#171514/);
  assert.match(css, /\.st-mobile-hero-hospitalidade \{ background:#f5eee4/);
  assert.match(css, /\.st-mobile-hero-portfolio \{ background:#111/);
  assert.match(css, /\.st-mobile-hero-consultoria \{ background:#f5f0e8/);
});


test("serviços e galerias recebem composição mobile por família de negócio", () => {
  assert.match(siteView, /st-serv-familia-\$\{familiaTemplate\}/);
  assert.match(siteView, /st-gal-familia-\$\{familiaTemplate\}/);
  for (const family of ["tecnico", "hospitalidade", "beleza", "portfolio", "imobiliario", "consultoria", "servicos"]) {
    assert.ok(css.includes(`.site .st-serv-familia-${family}`), `falta layout de serviços mobile para ${family}`);
  }
  assert.match(css, /\.site \.st-gal \.st-gi:first-child/);
  assert.match(css, /\.site \.st-gal-familia-hospitalidade/);
  assert.match(css, /\.site \.st-gal-familia-portfolio/);
});


test("a composição das secções e a classe do hero seguem o estilo escolhido", () => {
  assert.ok(siteView.includes("const ordemAtiva = ordemSecoes[estilo] ?? ordemPorLayout[layoutModelo] ?? ordemPorFamilia[familiaTemplate];"));
  assert.ok(siteView.includes("st-mobile-hero-estilo-${estilo}"));
});


test("os dez estilos têm sistemas próprios para serviços, passos, galeria e vantagens", () => {
  for (const style of ["moderno","elegante","ousado","vidro","minimal","pop","editorial","natureza","industrial","luxo"]) {
    for (const section of ["st-sec-servicos .st-servico","st-sec-como .st-passos","st-sec-galeria .st-gal","st-sec-vantagens .st-card"]) {
      assert.ok(css.includes(`.site[data-estilo="${style}"] .${section}`), `${style} não tem composição própria em ${section}`);
    }
  }
  assert.match(css, /@media \(max-width:719px\)[\s\S]*?st-sec-servicos/);
  assert.match(css, /@media \(max-width:380px\)[\s\S]*?st-sec-vantagens/);
});

test("os dez estilos alteram realmente a direção de arte do hero mobile", () => {
  const styles = ["moderno", "elegante", "ousado", "vidro", "minimal", "pop", "editorial", "natureza", "industrial", "luxo"];
  for (const style of styles) {
    assert.ok(css.includes(`.site[data-estilo="${style}"] {`) && css.includes(`--sf-bg:`), `faltam tokens visuais para ${style}`);
    assert.ok(css.includes(`.site[data-estilo="${style}"] .st-mobile-hero`), `o hero mobile não respeita o estilo ${style}`);
    assert.ok(css.includes(`.site[data-estilo="${style}"] .st-mobile-hero h1`), `a tipografia mobile não respeita o estilo ${style}`);
  }
  assert.match(siteView, /data-estilo=\{estilo\}/);
});


test("os dez estilos têm composições próprias de chamada final e contacto", () => {
  for (const style of ["moderno","elegante","ousado","vidro","minimal","pop","editorial","natureza","industrial","luxo"]) {
    assert.ok(css.includes(`.site[data-estilo="${style}"] .st-sec-cta .st-cta`), `falta CTA próprio para ${style}`);
    assert.ok(css.includes(`.site[data-estilo="${style}"] .st-sec-contacto .st-lista`), `falta contacto próprio para ${style}`);
  }
  assert.match(css, /@media \(max-width:719px\)[\s\S]*?st-sec-cta/);
});


test("as miniaturas desktop preenchem uma montra panorâmica sem janela vazia", () => {
  assert.match(css, /\.modelos-vitrine \.modelos-negocio-preview \.mini-thumb \{[\s\S]*?container-type:inline-size/);
  assert.match(css, /\.modelos-vitrine \.modelos-negocio-preview \.mini-thumb \.mini-in \{[\s\S]*?width:1120px!important/);
  assert.match(css, /zoom:calc\(100cqw \/ 1120px\)!important/);
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /\.st-hero-arte-foto \{[\s\S]*?max-width:none!important[\s\S]*?min-height:240px/);
  assert.match(css, /\.st-hero h1 \{[\s\S]*?font-size:clamp\(48px,6cqw,72px\)!important/);
  assert.match(css, /\.st-hero p \{[\s\S]*?font-size:clamp\(17px,1\.8cqw,20px\)!important/);
});

test("os cartões desktop têm foco visível e respeitam movimento reduzido", () => {
  const desktopStart = css.lastIndexOf("/* Galeria desktop — montra panorâmica");
  const desktopEnd = css.indexOf("/* Mobile back-to-top control", desktopStart);
  const desktop = css.slice(desktopStart, desktopEnd);
  assert.match(desktop, /\.modelos-negocio-destaque:focus-visible \{ outline:3px solid #ffc21a/);
  assert.match(desktop, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?\.modelos-negocio-destaque \{ transition:none/);
  assert.match(desktop, /\.modelos-negocio-destaque:hover \{ transform:none/);
});

test("a galeria desktop usa montras horizontais de largura total sem tocar no mobile", () => {
  assert.match(css, /@media \(min-width:761px\)[\s\S]*?grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css, /@media\(max-width:760px\)[\s\S]*?grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css, /@media \(min-width:761px\)/);
});

test("a galeria mobile apresenta o website no viewport mobile real, sem reduzir o canvas desktop", () => {
  const miniatura = readFileSync("src/components/Miniatura.tsx", "utf8");
  assert.match(miniatura, /demo mini thumb mobileThumb desktopThumb/);
  assert.match(siteView, /desktopThumb\?: boolean/);
  assert.match(siteView, /data-desktop-thumb=\{desktopThumb \? "true" : undefined\}/);
  assert.match(siteView, /\(!mini \|\| mobileThumb\) && \(!thumb \|\| mobileThumb\) && <section className=/);
  assert.match(siteView, /\(!mini \|\| mobileThumb\) && \(!thumb \|\| mobileThumb\) && \(\s*<details className="st-mobile-menu">/);
  assert.match(css, /width:390px!important[\s\S]*?zoom:\.70!important/);
  assert.match(css, /data-mobile-thumb="true"\] \.st-hero \{ display:none!important/);
  assert.match(css, /data-mobile-thumb="true"\] \.st-mobile-hero \{ display:flex!important/);
});


test("a galeria preserva a composição mobile/tablet fora do breakpoint desktop", () => {
  assert.match(siteView, /mobileThumb\?: boolean/);
  const desktopStart = css.lastIndexOf("/* Galeria desktop — montra panorâmica");
  const desktopRefresh = css.slice(desktopStart).split("/* Mobile back-to-top control")[0];
  assert.match(desktopRefresh, /@media \(min-width:761px\)/);
  assert.doesNotMatch(desktopRefresh, /@media\s*\(max-width:/);
});

test("a galeria desktop mostra o hero e a navegação desktop do website", () => {
  assert.match(css, /@media \(min-width:761px\)[\s\S]*?width:1120px!important/);
  assert.match(css, /data-desktop-thumb="true"\] \.st-mobile-hero,[\s\S]*?display:none!important/);
  assert.match(css, /data-desktop-thumb="true"\] \.st-hero \{[\s\S]*?display:block!important/);
  assert.match(css, /data-desktop-thumb="true"\] \.st-topo-in > \.st-nav \{[\s\S]*?display:flex!important/);
  assert.match(css, /data-desktop-thumb="true"\] \.st-mobile-menu \{[\s\S]*?display:none!important/);
});

test("mobile back-to-top is global, accessible and respects reduced motion", () => {
  assert.match(layout, /<VoltarTopo\s*\/>/);
  assert.match(voltarTopo, /window\.addEventListener\("scroll", atualizar, \{ passive: true \}\)/);
  assert.match(voltarTopo, /window\.scrollTo\(\{ top: 0, behavior:/);
  assert.match(voltarTopo, /aria-label="Voltar ao topo"/);
  assert.match(css, /\.sf-voltar-topo/);
  assert.match(css, /@media \(min-width: 761px\)[\s\S]*?\.sf-voltar-topo \{ display: none; \}/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /body:has\(\.barra-compra\) \.sf-voltar-topo \{[\s\S]*?bottom: calc\(124px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(css, /body:has\(\.site-real\) \.sf-voltar-topo \{[\s\S]*?bottom: calc\(84px \+ env\(safe-area-inset-bottom\)\)/);
});


test("as miniaturas adiam a montagem do website até se aproximarem do viewport", () => {
  const miniLazy = readFileSync("src/components/MiniLazy.tsx", "utf8");
  assert.match(miniLazy, /ligada \? children : null/);
  assert.match(miniLazy, /IntersectionObserver/);
  assert.match(miniLazy, /rootMargin: desktop \? "650px" : "300px"/);
  assert.match(miniLazy, /io\.disconnect\(\)/);
});


test("as miniaturas mostram um placeholder estável e acessível enquanto o preview carrega", () => {
  const miniLazy = readFileSync("src/components/MiniLazy.tsx", "utf8");
  assert.match(miniLazy, /mini-loading/);
  assert.match(miniLazy, /aria-busy=\{!ligada\}/);
  assert.match(css, /\.mini-thumb\.mini-loading::after/);
  assert.match(css, /sf-preview-shimmer/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)[\s\S]*?mini-loading::before \{ animation:none/);
});


test("a galeria permite comparar em direto os dez estilos no mesmo conjunto de negócios", () => {
  assert.match(comparador, /estiloComparacao/);
  assert.match(comparador, /Comparar estilos visuais/);
  assert.match(comparador, /ESTILOS_RECOMENDADOS/);
  assert.match(comparador, /aria-pressed=\{estiloComparacao === opcao\.id\}/);
  assert.match(comparador, /estiloComparacao === "recomendado" \? ids\[0\] : estiloComparacao/);
  assert.match(comparador, /Pré-visualização:/);
  assert.match(css, /\.modelos-comparador-estilos/);
  assert.match(css, /\.modelos-estilos-opcoes \{[\s\S]*?overflow-x:auto/);
  assert.match(css, /\.modelos-estilos-opcoes button:focus-visible/);
  assert.match(css, /@media \(max-width:760px\)[\s\S]*?\.modelos-estilos-opcoes \{/);
});


test("o redesign desktop fica isolado a partir dos 761px", () => {
  const desktopStart = css.lastIndexOf("/* Galeria desktop — montra panorâmica");
  const desktopEnd = css.indexOf("/* Mobile back-to-top control", desktopStart);
  const desktopRefresh = css.slice(desktopStart, desktopEnd);
  assert.match(desktopRefresh, /@media \(min-width:761px\)/);
  assert.match(desktopRefresh, /grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(desktopRefresh, /width:1120px!important/);
  assert.match(desktopRefresh, /st-mobile-hero,[\s\S]*?display:none!important/);
  assert.match(desktopRefresh, /st-hero \{[\s\S]*?display:block!important/);
  assert.match(desktopRefresh, /@media \(min-width:1700px\)/);
  assert.doesNotMatch(desktopRefresh, /@media\s*\(max-width:/);
});

test("as duas primeiras miniaturas têm prioridade e as restantes usam lazy loading em ambos os formatos", () => {
  const lazy = readFileSync("src/components/MiniLazy.tsx", "utf8");
  assert.match(lazy, /useState\(priority\)/);
  assert.match(lazy, /if \(priority\) \{\s*setLigada\(true\);\s*return;/);
  assert.match(lazy, /matchMedia\("\(min-width: 761px\)"\)/);
  assert.match(lazy, /setLigada\(true\)/);
  assert.match(comparador, /priority=\{index < 2\}/);
  assert.match(lazy, /new IntersectionObserver/);
  const desktopRefresh = css.slice(css.lastIndexOf("/* Galeria desktop — montra panorâmica"));
  assert.match(desktopRefresh, /width:1120px!important/);
  assert.match(desktopRefresh, /zoom:calc\(100cqw \/ 1120px\)!important/);
  assert.match(desktopRefresh, /st-mobile-hero/);
  assert.match(desktopRefresh, /st-hero/);
});
