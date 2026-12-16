import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/api/page.tsx", import.meta.url), "utf8");
const spec = readFileSync(new URL("../public/openapi.yaml", import.meta.url), "utf8");
const useCases = readFileSync(new URL("../src/app/api/APIUseCases.tsx", import.meta.url), "utf8");
const codeSamples = readFileSync(new URL("../src/app/api/APICodeSamples.tsx", import.meta.url), "utf8");
const planner = readFileSync(new URL("../src/app/api/APIIntegrationPlanner.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("portal público da API documenta os quatro endpoints e os exemplos", () => {
  for (const value of [
    "/api/v1/propostas", "/api/v1/propostas/{id}",
    "/api/v1/oportunidades", "/api/v1/oportunidades/{id}",
    "propostas:create", "propostas:read", "prospeccao:create", "prospeccao:read",
    "SITEFACIL_API_KEY", "PROPOSTA_ID", "OPORTUNIDADE_ID", "website_ausente_confirmado", "no-store",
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

test("portal API explica casos de uso e arquitetura sem enviar para documentação GitHub", () => {
  for (const value of [
    "O que pode construir com a API?",
    "CRM e gestão comercial",
    "Assistente ou bot",
    "n8n, Make ou automações",
    "Prospeção com validação",
    "Portal próprio para parceiros",
    "Como deve funcionar na prática?",
    "Backend privado",
    "revisão humana",
  ]) assert.ok(useCases.includes(value), `Falta no guia prático: ${value}`);
  assert.ok(page.includes('<APIUseCases />'));
  assert.ok(page.includes('href="#endpoints"'));
  assert.ok(!page.includes("github.com/treis335/sitefacil/blob/main/docs/API-INTEGRACOES.md"));
});

test("quickstart permite alternar linguagem e copiar exemplos sem expor chaves", () => {
  for (const value of ["cURL", "Node.js", "Python", "Copiar código", "navigator.clipboard.writeText", "SITEFACIL_API_KEY", "process.env.SITEFACIL_API_KEY", "os.environ"]) {
    assert.ok(codeSamples.includes(value), "Falta no exemplo interativo: " + value);
  }
  assert.ok(page.includes("<APICodeSamples />"));
});

test("planeador interativo apresenta cenários, scopes mínimos e briefings copiáveis", () => {
  for (const value of [
    "Ligar um CRM",
    "Criar um bot ou assistente",
    "Automatizar com n8n ou Make",
    "Criar um portal de parceiros",
    "Registar oportunidades validadas",
    "propostas:create",
    "propostas:read",
    "prospeccao:create",
    "prospeccao:read",
    "Copiar briefing",
    "navigator.clipboard.writeText",
    "SITEFACIL_API_KEY",
    "Nunca expor a chave no browser",
    "o planeador não cria chaves nem executa pedidos",
  ]) assert.ok(planner.includes(value), "Falta no planeador: " + value);
  assert.ok(page.includes("<APIIntegrationPlanner />"));
});
