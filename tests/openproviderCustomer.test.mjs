import assert from "node:assert/strict";
import test from "node:test";
import {
  construirPayloadClienteOpenprovider,
  criarOuRecuperarCustomerOpenprovider,
} from "../src/lib/dominios/openproviderCustomer.ts";

const dados = {
  tipoTitular: "pessoa_singular",
  nomeProprio: "Ana Maria",
  apelido: "Silva",
  identificadorFiscal: "123456789",
  email: "ana@example.pt",
  telefone: { indicativoPais: "+351", indicativoArea: "21", numero: "1234567" },
  morada: {
    rua: "Rua Exemplo",
    numero: "10",
    codigoPostal: "1000-001",
    localidade: "Lisboa",
    pais: "PT",
  },
};

const referencia = "8d6a8f3e-7b11-4b6f-9f2d-2a7b3b0f1234";
const config = () => ({
  baseUrl: "https://api.sandbox.openprovider.nl/v1beta",
  username: "sandbox",
  password: "secret",
  ip: "0.0.0.0",
  cacheKey: "test",
});

test("constrói o customer payload com NIF .pt e sem expor dados em comentários", () => {
  const payload = construirPayloadClienteOpenprovider(dados, referencia, "pt");
  assert.equal(payload.name.full_name, "Ana Maria Silva");
  assert.equal(payload.additional_data?.cif_nif_number, "123456789");
  assert.equal(payload.comments, "sitefacil-domain:" + referencia);
  assert.equal(payload.email, dados.email);
});

test("cria customer handle apenas na sandbox", async () => {
  const chamadas = [];
  const resultado = await criarOuRecuperarCustomerOpenprovider(
    dados,
    referencia,
    "pt",
    {
      configuracao: () => ({ ...config(), baseUrl: "https://api.openprovider.eu/v1beta" }),
      token: async () => "token",
      pedido: async (url, init) => {
        chamadas.push({ url, init });
        if (url.includes("/domains/additional-data/customers?")) return { data: [] };
        return { data: { results: [] } };
      },
    },
  ).catch((erro) => erro);
  assert.match(resultado.message, /só está disponível na sandbox/i);
  assert.equal(chamadas.length, 0);
});

test("recupera handle após resposta incerta sem repetir POST", async () => {
  const chamadas = [];
  let pesquisa = 0;
  const resultado = await criarOuRecuperarCustomerOpenprovider(
    dados,
    referencia,
    "pt",
    {
      configuracao: config,
      token: async () => "token",
      pedido: async (url, init) => {
        chamadas.push({ url, init });
        if (url.includes("/domains/additional-data/customers?")) return { data: [] };
        if (url.includes("/customers?")) {
          pesquisa += 1;
          return {
            data: {
              results: pesquisa === 1 ? [] : [{
                handle: "AS123456-PT",
                comments: "sitefacil-domain:" + referencia,
              }],
            },
          };
        }
        if (init.method === "POST") throw new Error("timeout");
        throw new Error("unexpected request");
      },
    },
  );

  assert.deepEqual(resultado, { handle: "AS123456-PT", recuperado: true });
  assert.equal(chamadas.filter((c) => c.init.method === "POST").length, 1);
});


test("reconcilia operações submetidas sem permitir um segundo POST", async () => {
  const chamadas = [];
  await assert.rejects(
    criarOuRecuperarCustomerOpenprovider(dados, referencia, "pt", {
      configuracao: config,
      token: async () => "token",
      permitirCriacao: false,
      pedido: async (url, init) => {
        chamadas.push({ url, init });
        return { data: { results: [] } };
      },
    }),
    /permanece em reconciliação/i,
  );
  assert.equal(chamadas.length, 1);
  assert.equal(chamadas.some((chamada) => chamada.init.method === "POST"), false);
});

test("não envia POST se a reserva persistente já não pertencer à execução", async () => {
  const chamadas = [];
  let marcou = 0;
  await assert.rejects(
    criarOuRecuperarCustomerOpenprovider(dados, referencia, "pt", {
      configuracao: config,
      token: async () => "token",
      antesDeCriar: async () => {
        marcou += 1;
        return false;
      },
      pedido: async (url, init) => {
        chamadas.push({ url, init });
        if (url.includes("/domains/additional-data/customers?")) return { data: [] };
        if (url.includes("/customers?")) return { data: { results: [] } };
        return { data: {} };
      },
    }),
    /reserva da operação expirou/i,
  );
  assert.equal(marcou, 1);
  assert.equal(chamadas.some((chamada) => chamada.init.method === "POST"), false);
});


test("não cria outro titular quando a pesquisa encontra referência sem handle válido", async () => {
  const chamadas = [];
  await assert.rejects(
    criarOuRecuperarCustomerOpenprovider(dados, referencia, "com", {
      configuracao: config,
      token: async () => "token",
      pedido: async (url, init) => {
        chamadas.push({ url, init });
        return {
          data: {
            results: [{ comments: "sitefacil-domain:" + referencia, handle: "INVALID" }],
          },
        };
      },
    }),
    /sem handle válido/i,
  );
  assert.equal(chamadas.some((chamada) => chamada.init.method === "POST"), false);
});

test("recusa referências que não sejam UUID", () => {
  assert.throws(() => construirPayloadClienteOpenprovider(dados, "dominio-123", "com"));
});
