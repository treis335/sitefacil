import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/conta/dominios/page.tsx", import.meta.url), "utf8");
const search = readFileSync(new URL("../src/components/PesquisaDominios.tsx", import.meta.url), "utf8");

test("a área de domínios distingue pesquisa informativa de compra e registo reais", () => {
  assert.ok(page.includes("A pesquisa é apenas informativa."));
  assert.ok(page.includes("não é criado qualquer pedido, reserva ou cobrança"));
  assert.ok(page.toLocaleLowerCase("pt-PT").includes("a compra e a ligação automática ainda estão a ser preparadas"));
  assert.ok(!page.includes("Compra na sua conta"));
  assert.ok(!page.includes("Configuramos o domínio e o certificado de segurança"));
});

test("pesquisa não promete reserva e mostra registo e renovação separadamente", () => {
  assert.ok(search.includes("Registo:"));
  assert.ok(search.includes("Renovação anual:"));
  assert.ok(search.includes("A pesquisa não reserva o domínio"));
  assert.ok(search.includes("preço final será confirmado antes da compra"));
});
