import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const siteView = readFileSync("src/components/SiteView.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("o estilo orgânico é uma direção universal disponível", () => {
  assert.match(negocios, /id: "organico", nome: "Orgânico"/);
  assert.match(negocios, /if \(estiloId === "organico"\)[\s\S]*?layout: "organic-editorial"/);
});

test("o modelo orgânico usa uma ordem editorial própria e mantém as secções editáveis", () => {
  assert.match(siteView, /"organic-editorial": \["sobre", "galeria", "servicos", "vantagens"/);
  assert.match(siteView, /"organico"\)\.includes\(estilo\)/);
});

test("a direção orgânica tem identidade própria e hero fotográfico em mobile", () => {
  assert.match(css, /\.site\[data-layout="organic-editorial"\] \.st-hero/);
  assert.match(css, /--organic-green:#183d2b/);
  assert.match(css, /grid-template-columns:1\.3fr 1fr 1fr/);
  assert.match(css, /\.site\[data-layout="organic-editorial"\] \.st-mobile-hero \{ display:none!important; \}/);
  assert.match(css, /\.site\[data-layout="organic-editorial"\] \.st-hero \{\s*display:flex!important/);
});
