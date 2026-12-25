import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const conta = readFileSync("src/lib/conta.ts", "utf8");
const home = readFileSync("src/app/conta/page.tsx", "utf8");
const purchases = readFileSync("src/app/conta/compras/page.tsx", "utf8");
const requests = readFileSync("src/app/conta/pedidos/page.tsx", "utf8");
const detail = readFileSync("src/app/conta/sites/[id]/page.tsx", "utf8");
const editor = readFileSync("src/app/conta/sites/[id]/editar/page.tsx", "utf8");
const domains = readFileSync("src/app/conta/dominios/page.tsx", "utf8");

test("account loader distinguishes failures for each optional dataset", () => {
  assert.match(conta, /erroSites: !!d\.error/);
  assert.match(conta, /erroCompras: o\.compras !== false && !!c\.error/);
  assert.match(conta, /erroPedidos: o\.pedidos !== false && !!p\.error/);
  assert.match(conta, /erroDominios: !!dm\.error/);
});

test("customer history pages never present query failures as empty history", () => {
  assert.match(purchases, /erroCompras \?/);
  assert.match(requests, /erroPedidos \?/);
});

test("customer dashboard avoids false zero counts when history is unavailable", () => {
  assert.match(home, /erroCompras \? "—"/);
  assert.match(home, /erroPedidos \? "—"/);
  assert.match(home, /!erroCompras && !erroPedidos && atividade\.length/);
});

test("domain manager distinguishes failed site and domain queries from empty results", () => {
  assert.match(domains, /erroSites \?/);
  assert.match(domains, /Não foi possível carregar os seus sites/);
  assert.match(domains, /erroDominios \?/);
  assert.match(domains, /Não foi possível consultar os domínios já associados/);
  assert.match(domains, /siteSelecionado && !erroSites/);
});

test("site detail and editor distinguish a failed site lookup from a missing site", () => {
  assert.match(detail, /if \(erroSites\) return/);
  assert.match(editor, /if \(erroSites\) return/);
});
