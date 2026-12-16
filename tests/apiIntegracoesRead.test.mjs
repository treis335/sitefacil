import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const auth = readFileSync(new URL("../src/lib/integracaoApi.ts", import.meta.url), "utf8");
const propostas = readFileSync(new URL("../src/app/api/v1/propostas/[id]/route.ts", import.meta.url), "utf8");
const oportunidades = readFileSync(new URL("../src/app/api/v1/oportunidades/[id]/route.ts", import.meta.url), "utf8");
const migration = readFileSync(new URL("../supabase/migrations/20261216130854_api_integracoes_consulta.sql", import.meta.url), "utf8");
const createProposal = readFileSync(new URL("../src/app/api/v1/propostas/route.ts", import.meta.url), "utf8");
const proposalLibrary = readFileSync(new URL("../src/lib/propostas.ts", import.meta.url), "utf8");

test("endpoints de leitura exigem autenticação ativa, scope e rate limit", () => {
  assert.match(auth, /formatoChaveIntegracao\(token\)/);
  assert.match(auth, /hashChaveIntegracao\(token\)/);
  assert.match(auth, /!data\.ativo \|\| data\.revogado_em/);
  assert.match(auth, /scopes\.includes\(scope\)/);
  assert.match(auth, /permitirPedidoPorIdentificador/);
  assert.match(auth, /integracao-leitura:/);
});

test("consulta de proposta está limitada à integração proprietária e não expõe dados do site", () => {
  assert.match(propostas, /propostas:read/);
  assert.match(propostas, /\.eq\("integracao_id", integracao\.id\)/);
  assert.match(propostas, /Cache-Control.*no-store/);
  assert.doesNotMatch(propostas, /dados_site|telefone|email|morada/);
});

test("consulta de oportunidade está limitada à origem e à demonstração da mesma integração", () => {
  assert.match(oportunidades, /prospeccao:read/);
  assert.match(oportunidades, /\.eq\("origem_integracao_id", integracao\.id\)/);
  assert.match(oportunidades, /\.eq\("integracao_id", integracao\.id\)/);
  assert.doesNotMatch(oportunidades, /telefone|email|origem_url|origem_licenca/);
});

test("migração permite scopes mínimos e associa propostas às integrações", () => {
  for (const scope of ["propostas:create", "propostas:read", "prospeccao:create", "prospeccao:read"]) {
    assert.ok(migration.includes(scope));
  }
  assert.match(migration, /add column if not exists integracao_id uuid/);
  assert.match(migration, /propostas_sites_integracao_estado_idx/);
});

test("propostas criadas por API guardam a integração proprietária", () => {
  assert.match(createProposal, /integracaoId: integracao\.id/);
  assert.match(proposalLibrary, /integracao_id: opcoes\.integracaoId \?\? null/);
});
