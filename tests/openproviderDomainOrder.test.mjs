import test from "node:test";
import assert from "node:assert/strict";
import { criarOuRecuperarRegistoOpenprovider } from "../src/lib/dominios/openproviderDomainOrder.ts";

const referencia = "123e4567-e89b-42d3-a456-426614174000";
const config = () => ({ baseUrl: "https://api.sandbox.openprovider.nl/v1beta" });
const payload = {
  domain: { name: "exemplo", extension: "com" },
  period: 1,
  owner_handle: "AB123456-PT",
  admin_handle: "AB123456-PT",
  tech_handle: "AB123456-PT",
  billing_handle: "AB123456-PT",
  ns_group: "dns-openprovider",
  autorenew: "off",
  comments: "sitefacil-domain-registration:" + referencia,
};

test("recupera um domínio existente pela referência sem criar outro", async () => {
  let posts = 0;
  const result = await criarOuRecuperarRegistoOpenprovider(payload, referencia, {
    configuracao: config,
    token: async () => "token",
    pedido: async (url, init) => {
      if (init.method === "POST") posts++;
      return { data: { results: [{
        id: 123,
        status: "ACT",
        comments: payload.comments,
        expiration_date: "2027-01-01",
      }] } };
    },
  });
  assert.equal(result.registo.id, 123);
  assert.equal(result.recuperado, true);
  assert.equal(posts, 0);
});

test("não repete POST quando a operação está em reconciliação", async () => {
  let posts = 0;
  await assert.rejects(() => criarOuRecuperarRegistoOpenprovider(payload, referencia, {
    configuracao: config,
    permitirCriacao: false,
    token: async () => "token",
    pedido: async (url, init) => {
      if (init.method === "POST") posts++;
      return { data: { results: [] } };
    },
  }), /não será repetido o POST/i);
  assert.equal(posts, 0);
});

test("recusa produção", async () => {
  await assert.rejects(() => criarOuRecuperarRegistoOpenprovider(payload, referencia, {
    configuracao: () => ({ baseUrl: "https://api.openprovider.eu/v1beta" }),
    token: async () => "token",
    pedido: async () => ({ data: {} }),
  }), /só está disponível na sandbox/i);
});

test("não envia POST se a reserva não puder ser marcada", async () => {
  let posts = 0;
  await assert.rejects(() => criarOuRecuperarRegistoOpenprovider(payload, referencia, {
    configuracao: config,
    token: async () => "token",
    antesDeCriar: async () => false,
    pedido: async (url, init) => {
      if (init.method === "POST") posts++;
      return { data: { results: [] } };
    },
  }), /pedido ao fornecedor não foi enviado/i);
  assert.equal(posts, 0);
});

test("falha em modo fechado quando a resposta é ambígua", async () => {
  let posts = 0;
  await assert.rejects(() => criarOuRecuperarRegistoOpenprovider(payload, referencia, {
    configuracao: config,
    token: async () => "token",
    antesDeCriar: async () => true,
    pedido: async (url, init) => {
      if (init.method === "POST") {
        posts++;
        return { data: { id: 321, status: "UNKNOWN" } };
      }
      return { data: { results: [] } };
    },
  }), /pendente de reconciliação/i);
  assert.equal(posts, 1);
});


test("normaliza os nomes de datas usados na lista Openprovider", async () => {
  const result = await criarOuRecuperarRegistoOpenprovider(payload, referencia, {
    configuracao: config,
    token: async () => "token",
    pedido: async () => ({
      data: { results: [{
        id: 124,
        status: "ACT",
        comments: payload.comments,
        active_date: "2026-12-14 10:30:00",
        expired_at: "2027-12-14 10:30:00",
      }] },
    }),
  });
  assert.equal(result.registo.activation_date, "2026-12-14 10:30:00");
  assert.equal(result.registo.expiration_date, "2027-12-14 10:30:00");
});
