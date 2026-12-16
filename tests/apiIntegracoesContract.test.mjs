import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const propostas = readFileSync(new URL("../src/app/api/v1/propostas/route.ts", import.meta.url), "utf8");
const oportunidades = readFileSync(new URL("../src/app/api/v1/oportunidades/route.ts", import.meta.url), "utf8");
const docs = readFileSync(new URL("../docs/API-INTEGRACOES.md", import.meta.url), "utf8");

test("ambos os endpoints autenticam por token com hash, estado e scope", () => {
  for (const source of [propostas, oportunidades]) {
    assert.match(source, /formatoChaveIntegracao\(token\)/);
    assert.match(source, /hashChaveIntegracao\(token\)/);
    assert.match(source, /\.eq\("key_hash"/);
    assert.match(source, /!integracao\.ativo \|\| integracao\.revogado_em/);
    assert.match(source, /Array\.isArray\(integracao\.scopes\)/);
    assert.match(source, /permitirPedidoPorIdentificador/);
    assert.match(source, /Cache-Control.*no-store/);
  }
});

test("cada endpoint exige o scope correspondente e tem limite de corpo", () => {
  assert.match(propostas, /scopes\.includes\("propostas:create"\)/);
  assert.match(propostas, /30_000/);
  assert.match(oportunidades, /scopes\.includes\("prospeccao:create"\)/);
  assert.match(oportunidades, /12_?000/);
});

test("API de oportunidades exige origem declarada, ausência de website e verifica duplicados", () => {
  assert.match(oportunidades, /website_ausente_confirmado !== true/);
  assert.match(oportunidades, /fonte_confirmada !== true/);
  assert.match(oportunidades, /urlGoogleMaps/);
  assert.match(oportunidades, /origem_licenca/);
  assert.match(oportunidades, /\.ilike\("nome_negocio"/);
  assert.match(oportunidades, /\.ilike\("cidade"/);
});

test("documentação inclui exemplos de servidor, scopes, erros e rotação de chaves", () => {
  assert.match(docs, /SITEFACIL_API_KEY/);
  assert.match(docs, /propostas:create/);
  assert.match(docs, /prospeccao:create/);
  assert.match(docs, /\| `429` \|/);
  assert.match(docs, /Rotação e operação segura/);
  assert.match(docs, /não disponibiliza atualmente uma chave de idempotência/);
});
