import test from "node:test";
import assert from "node:assert/strict";
import { lerConsentimentoLocal } from "../src/lib/consentimento.ts";

const agora = 1_800_000_000_000;
const ano = 365 * 24 * 60 * 60 * 1000;

test("aceita uma escolha versionada ainda válida", () => {
  const raw = JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora, expiraEm: agora + ano });
  assert.deepEqual(lerConsentimentoLocal(raw, agora), {
    versao: 1, escolha: "all", criadoEm: agora, expiraEm: agora + ano,
  });
});

test("aceita a recusa de opções não essenciais durante o prazo", () => {
  const raw = JSON.stringify({ versao: 1, escolha: "essencial", criadoEm: agora, expiraEm: agora + ano });
  assert.equal(lerConsentimentoLocal(raw, agora)?.escolha, "essencial");
});

test("rejeita uma preferência expirada", () => {
  const raw = JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora - ano, expiraEm: agora });
  assert.equal(lerConsentimentoLocal(raw, agora), null);
});

test("rejeita formatos antigos sem prazo e registos inválidos", () => {
  assert.equal(lerConsentimentoLocal("all", agora), null);
  assert.equal(lerConsentimentoLocal(JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora }), agora), null);
  assert.equal(lerConsentimentoLocal(JSON.stringify({ versao: 2, escolha: "all", criadoEm: agora, expiraEm: agora + ano }), agora), null);
  assert.equal(lerConsentimentoLocal("não é json", agora), null);
  assert.equal(lerConsentimentoLocal(null, agora), null);
});

test("não permite prolongar a validade para além de 12 meses da escolha original", () => {
  const raw = JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora, expiraEm: agora + ano + 1 });
  assert.equal(lerConsentimentoLocal(raw, agora), null);
  const futuro = JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora + 1, expiraEm: agora + ano + 1 });
  assert.equal(lerConsentimentoLocal(futuro, agora), null);
});

test("não aceita uma data de expiração não numérica ou infinita", () => {
  assert.equal(lerConsentimentoLocal(JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora, expiraEm: "amanhã" }), agora), null);
  assert.equal(lerConsentimentoLocal(JSON.stringify({ versao: 1, escolha: "all", criadoEm: agora, expiraEm: null }), agora), null);
});
