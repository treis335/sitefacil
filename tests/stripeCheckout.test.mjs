import assert from "node:assert/strict";
import test from "node:test";
import { decidirCheckout } from "../src/lib/checkoutPolicy.ts";

const criadoEm = "2026-12-14T10:00:00.000Z";
const agora = Date.parse("2026-12-14T11:00:00.000Z");

test("cria a sessão para uma tentativa reservada sem sessão", () => {
  assert.equal(decidirCheckout({ estado: "criando", sessaoId: null, sessaoEstado: null, sessaoUrl: null, criadoEm, agora }), "criar");
});

test("reutiliza uma sessão aberta em vez de criar outra", () => {
  assert.equal(decidirCheckout({ estado: "aberta", sessaoId: "cs_1234567890", sessaoEstado: "open", sessaoUrl: "https://checkout.stripe.test/x", criadoEm, agora }), "reutilizar");
});

test("não cria uma nova cobrança enquanto um pagamento assíncrono aguarda", () => {
  assert.equal(decidirCheckout({ estado: "aguarda_pagamento", sessaoId: "cs_1234567890", sessaoEstado: "complete", sessaoUrl: null, criadoEm, agora }), "aguardar");
});

test("marca sessão expirada para permitir uma nova tentativa", () => {
  assert.equal(decidirCheckout({ estado: "aberta", sessaoId: "cs_1234567890", sessaoEstado: "expired", sessaoUrl: null, criadoEm, agora }), "expirar");
});

test("recupera criação interrompida dentro da janela segura de idempotência", () => {
  assert.equal(decidirCheckout({ estado: "criando", sessaoId: null, sessaoEstado: null, sessaoUrl: null, criadoEm, agora }), "criar");
});

test("bloqueia tentativa de criação antiga para não reutilizar uma chave Stripe possivelmente expirada", () => {
  const antigo = "2026-12-13T00:00:00.000Z";
  assert.equal(decidirCheckout({ estado: "criando", sessaoId: null, sessaoEstado: null, sessaoUrl: null, criadoEm: antigo, agora }), "revisao");
});

test("falha em modo fechado quando a sessão guardada não pode ser verificada", () => {
  assert.equal(decidirCheckout({ estado: "aberta", sessaoId: "cs_1234567890", sessaoEstado: null, sessaoUrl: null, criadoEm, agora }), "revisao");
});
