import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const miniatura = ler("src/components/Miniatura.tsx");
const view = ler("src/components/SiteView.tsx");
const css = ler("src/app/globals.css");
const audit = ler("scripts/audit-templates.mjs");
const negocios = ler("src/lib/negocios.ts");

test("os cartões usam um modo de miniatura dedicado e isolado do editor", () => {
  assert.ok(miniatura.includes('<MiniLazy className="mini-thumb" priority={priority}>'));
  assert.ok(view.includes('data-thumb={thumb ? "true" : undefined}'));
  assert.ok(view.includes("{thumb ? <>{secoes.servicos}{secoes.vantagens}</> : ordemAtiva.map((secao) => secoes[secao])}"));
});

test("os previews deixam de encolher uma página desktop de 1000px", () => {
  const block = css.slice(css.lastIndexOf("/* Pré-visualizações da galeria:"));
  assert.ok(block.includes("container-type: inline-size"));
  assert.ok(block.includes("width: 100% !important"));
  assert.ok(block.includes("zoom: 1 !important"));
  assert.ok(!block.includes("width: 1000px"));
  assert.ok(block.includes("@container site-thumb (max-width: 250px)"));
});

test("título e proposta mantêm tamanhos legíveis e são adaptados ao cartão", () => {
  const block = css.slice(css.lastIndexOf("/* Pré-visualizações da galeria:"));
  assert.ok(block.includes("font-size: clamp(16px, 5.5cqw, 21px)"));
  assert.ok(block.includes("font-size: clamp(8px, 2.8cqw, 10px)"));
  assert.ok(block.includes("-webkit-line-clamp: 2"));
  assert.ok(block.includes("st-hero-arte"));
});

test("o audit de templates protege a legibilidade das miniaturas", () => {
  assert.ok(audit.includes("Miniaturas continuam a ser reduzidas"));
  assert.ok(audit.includes("Miniaturas estreitas não têm composição própria."));
});


test("cada setor recebe uma família de layout e uma sequência de secções própria", () => {
  assert.ok(negocios.includes("export const FAMILIA_TEMPLATE"));
  assert.ok(view.includes("data-familia={familiaTemplate}"));
  assert.ok(view.includes("const ordemPorFamilia"));
  assert.ok(view.includes("const ordemAtiva = ordemSecoes[estilo] ?? ordemPorLayout[layoutModelo] ?? ordemPorFamilia[familiaTemplate]"));
  assert.ok(view.includes("ordemAtiva.map((secao) => secoes[secao])"));
  for (const familia of ["tecnico", "servicos", "beleza", "hospitalidade", "portfolio", "imobiliario", "consultoria"]) {
    assert.ok(css.includes(`data-familia="${familia}"`), `Falta composição CSS para ${familia}`);
  }
});


test("as demonstrações não ativam telefones, WhatsApp ou redes sociais fictícias", () => {
  assert.match(view, /const L = \(url: string\) => \(ed \|\| demo \? undefined : url\)/);
  assert.doesNotMatch(view, /Demonstração · contactos, dados e imagens meramente ilustrativos/);
  assert.match(view, /preview && !demo/);
  assert.match(view, /return t \? <span \{\.\.\.r\} aria-disabled="true">/);
  assert.equal((view.match(/t=\{thumb \|\| demo\}/g) ?? []).length, 17);
  assert.match(view, /t=\{thumb\} className="st-mobile-menu-link" href=\{item\.href\}/);
});


test("os modelos mantêm hierarquia tipográfica e interações visuais consistentes", () => {
  const visual = css.slice(css.lastIndexOf("/* Acabamento transversal dos modelos: tipografia, fotografia e FAQ. */"));
  assert.match(visual, /text-wrap: balance/);
  assert.match(visual, /\.st-eyebrow::before/);
  assert.match(visual, /\.st-faq\[open\] summary::after/);
  assert.match(visual, /\.st-faq summary:focus-visible/);
  assert.match(visual, /object-fit: cover/);
  assert.match(visual, /@media \(max-width: 719px\)/);
  assert.match(visual, /prefers-reduced-motion: reduce/);
});
