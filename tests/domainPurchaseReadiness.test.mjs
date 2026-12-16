import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/conta/dominios/page.tsx", import.meta.url), "utf8");
const guide = readFileSync(new URL("../src/lib/ajuda.ts", import.meta.url), "utf8");
const search = readFileSync(new URL("../src/components/PesquisaDominios.tsx", import.meta.url), "utf8");

test("a área de domínios não promete compra ou ligação que ainda não estão ativas", () => {
  assert.ok(page.includes("A pesquisa é apenas informativa."));
  assert.ok(page.includes("não é criado qualquer pedido, reserva ou cobrança"));
  assert.ok(page.includes("A compra e a ligação automática ainda estão a ser preparadas"));
  assert.ok(page.includes("a ligação DNS/SSL ainda não estão ativas"));
  assert.ok(!page.includes("Compra na sua conta"));
  assert.ok(!page.includes("Configuramos o domínio e o certificado de segurança"));
});

test("a página e a ajuda distinguem o estado atual da pesquisa informativa", () => {
  for (const source of [page, guide]) {
    assert.ok(source.includes("não reserva") || source.includes("não cria uma reserva"));
    assert.ok(source.includes("ainda não estão ativos") || source.includes("ainda não estão ativas"));
  }
  assert.ok(search.includes("A pesquisa não reserva o domínio"));
  assert.ok(search.includes("preço final será confirmado antes da compra"));
});

test("a pesquisa apresenta registo e renovação separadamente e volta a confirmar o preço antes da compra", () => {
  assert.ok(search.includes("Registo:"));
  assert.ok(search.includes("Renovação anual:"));
  assert.ok(search.includes("A pesquisa não reserva o domínio"));
  assert.ok(search.includes("preço final será confirmado antes da compra"));
});
