import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/api/page.tsx", import.meta.url), "utf8");
const spec = readFileSync(new URL("../public/openapi.yaml", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("portal público da API documenta os quatro endpoints e os exemplos", () => {
  for (const value of [
    "/api/v1/propostas", "/api/v1/propostas/{id}",
    "/api/v1/oportunidades", "/api/v1/oportunidades/{id}",
    "propostas:create", "propostas:read", "prospeccao:create", "prospeccao:read",
    "Node.js", "Python", "cURL", "SITEFACIL_API_KEY", "replace(/\\/+$/, \"\")", "rstrip(\"/\")", "PROPOSTA_ID", "OPORTUNIDADE_ID", "website_ausente_confirmado", "no-store",
  ]) assert.ok(page.includes(value), `Falta no portal: ${value}`);
});

test("especificação OpenAPI descreve os quatro endpoints e autenticação Bearer", () => {
  for (const value of [
    "openapi: 3.1.0", "bearerAuth", "/api/v1/propostas:",
    "/api/v1/propostas/{id}:", "/api/v1/oportunidades:",
    "/api/v1/oportunidades/{id}:", "CriarProposta", "CriarOportunidade",
    "EstadoProposta", "EstadoOportunidade",
  ]) assert.ok(spec.includes(value), `Falta na OpenAPI: ${value}`);
});

test("suite principal inclui os testes do portal API", () => {
  assert.ok(packageJson.scripts["test:domains"].includes("tests/apiDocsPage.test.mjs"));
});

test("portal público é incluído no sitemap", () => {
  assert.ok(sitemap.includes('${SITE_URL}/api'));
  assert.ok(spec.includes("https://sitefacil-gamma.vercel.app"));
  assert.ok(spec.includes("#/components/schemas/Erro"));
});
