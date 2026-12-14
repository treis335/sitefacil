import assert from "node:assert/strict";
import test from "node:test";
import {
  construirPayloadRegistoOpenprovider,
  normalizarRespostaRegistoOpenprovider,
} from "../src/lib/dominios/openproviderRegistration.ts";

const uuid = "123e4567-e89b-42d3-a456-426614174000";

test("prepara registo .com com titular em todos os contactos e renovação desligada", () => {
  const payload = construirPayloadRegistoOpenprovider({
    dominio: "exemplo.com",
    titularHandle: "AB123456-PT",
    referencia: uuid,
  });

  assert.deepEqual(payload.domain, { name: "exemplo", extension: "com" });
  assert.equal(payload.owner_handle, "AB123456-PT");
  assert.equal(payload.admin_handle, "AB123456-PT");
  assert.equal(payload.tech_handle, "AB123456-PT");
  assert.equal(payload.billing_handle, "AB123456-PT");
  assert.equal(payload.autorenew, "off");
  assert.equal(payload.ns_group, "dns-openprovider");
});

test("exige handles administrativos e técnicos próprios do Openprovider para .pt", () => {
  assert.throws(() => construirPayloadRegistoOpenprovider({
    dominio: "exemplo.pt",
    titularHandle: "AB123456-PT",
    referencia: uuid,
  }), /administrativo .pt/);

  const payload = construirPayloadRegistoOpenprovider({
    dominio: "exemplo.pt",
    titularHandle: "AB123456-PT",
    referencia: uuid,
    handleAdministrativo: "OP123456-PT",
    handleTecnico: "OP123457-PT",
  });
  assert.equal(payload.owner_handle, "AB123456-PT");
  assert.equal(payload.admin_handle, "OP123456-PT");
  assert.equal(payload.tech_handle, "OP123457-PT");
});

test("recusa extensões, nomes, handles e referências inválidas", () => {
  assert.throws(() => construirPayloadRegistoOpenprovider({
    dominio: "exemplo.net",
    titularHandle: "AB123456-PT",
    referencia: uuid,
  }), /Só são suportados/);
  assert.throws(() => construirPayloadRegistoOpenprovider({
    dominio: "exemplo.pt",
    titularHandle: "AB123456-PT",
    referencia: uuid,
    handleAdministrativo: "AB123456-PT",
    handleTecnico: "invalido",
  }), /técnico .pt/);
  assert.throws(() => construirPayloadRegistoOpenprovider({
    dominio: "exemplo.com",
    titularHandle: "invalido",
    referencia: uuid,
  }), /titular/);
  assert.throws(() => construirPayloadRegistoOpenprovider({
    dominio: "exemplo.com",
    titularHandle: "AB123456-PT",
    referencia: "nao-e-uuid",
  }), /referência/);
});

test("aceita apenas respostas de registo ACT ou REQ com ID válido", () => {
  assert.deepEqual(
    normalizarRespostaRegistoOpenprovider({
      id: 12345,
      status: "ACT",
      activation_date: "2026-12-14T10:00:00Z",
      renewal_date: "2027-12-14T10:00:00Z",
    }),
    {
      id: 12345,
      status: "ACT",
      activation_date: "2026-12-14T10:00:00Z",
      renewal_date: "2027-12-14T10:00:00Z",
    },
  );
  assert.equal(normalizarRespostaRegistoOpenprovider({ id: 42, status: "req" }).status, "REQ");
  assert.throws(() => normalizarRespostaRegistoOpenprovider({ id: "123", status: "ACT" }), /não confirma/);
  assert.throws(() => normalizarRespostaRegistoOpenprovider({ id: 123, status: "FAI" }), /não confirma/);
});
