import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layout = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");

test("metadados globais definem URL base, Open Graph e Twitter cards", () => {
  for (const value of [
    'metadataBase: new URL(SITE_URL)',
    'openGraph:',
    'locale: "pt_PT"',
    'siteName: MARCA',
    'twitter:',
    'card: "summary"',
  ]) {
    assert.ok(layout.includes(value), "Falta metadado: " + value);
  }
});

test("documento declara português de Portugal e mantém o nome da marca", () => {
  assert.ok(layout.includes('<html lang="pt-PT"'));
  assert.ok(layout.includes("title: MARCA"));
  assert.ok(!layout.includes('template: "%s | " + MARCA'));
});

test("o formulário de criação usa metadados por atividade e não é indexado", () => {
  const page = readFileSync(new URL("../src/app/comprar/[tipo]/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes("export async function generateMetadata"));
  assert.ok(page.includes("Criar site para ${negocio.nome} | ${MARCA}"));
  assert.ok(page.includes("robots: { index: false, follow: false }"));
});

test("a confirmação de pagamento não é indexada", () => {
  const page = readFileSync(new URL("../src/app/comprar/sucesso/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes("Confirmação de pagamento | ${MARCA}"));
  assert.ok(page.includes("robots: { index: false, follow: false }"));
});
