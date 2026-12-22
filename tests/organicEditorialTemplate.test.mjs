import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const siteView = readFileSync("src/components/SiteView.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("o estilo orgânico é uma direção universal disponível", () => {
  assert.ok(negocios.includes('id: "organico", nome: "Orgânico"'));
  assert.ok(negocios.includes('layout: "organic-editorial"'));
});

test("o modelo orgânico usa uma ordem editorial própria e mantém as secções editáveis", () => {
  assert.ok(siteView.includes('"organic-editorial": ["sobre", "galeria", "servicos", "vantagens"'));
  assert.ok(siteView.includes('"organico"].includes(estilo)'));
});

test("a direção orgânica tem identidade própria e hero fotográfico em mobile", () => {
  assert.ok(css.includes('.site[data-layout="organic-editorial"] .st-hero'));
  assert.ok(css.includes('--organic-green:#183d2b'));
  assert.ok(css.includes('grid-template-columns:1.3fr 1fr 1fr'));
  assert.ok(css.includes('.site[data-layout="organic-editorial"] .st-mobile-hero { display:none!important; }'));
});

test("o modelo orgânico contém conteúdo e componentes dentro do viewport mobile estreito", () => {
  assert.ok(css.includes('Editorial orgânico — contenção real em ecrãs estreitos'));
  assert.ok(css.includes('.site[data-layout="organic-editorial"] *'));
  assert.ok(css.includes('overflow-wrap:anywhere'));
  assert.ok(css.includes('grid-template-columns:minmax(0,1fr)'));
  assert.ok(css.includes('@media (max-width:360px)'));
  assert.ok(css.includes('flex-basis:100%'));
});
