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
