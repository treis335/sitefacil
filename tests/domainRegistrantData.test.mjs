import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import {
  cifrarDadosTitular,
  decifrarDadosTitular,
} from "../src/lib/dominios/dadosTitular.ts";

const dados = {
  tipoTitular: "pessoa_singular",
  nomeProprio: "Ana",
  apelido: "Silva",
  identificadorFiscal: "123456789",
  email: "ana@example.pt",
  telefone: {
    indicativoPais: "+351",
    indicativoArea: "21",
    numero: "1234567",
  },
  morada: {
    rua: "Rua de Teste",
    numero: "10",
    codigoPostal: "1000-001",
    localidade: "Lisboa",
    pais: "PT",
  },
};

function comChave(callback) {
  const anterior = process.env.DOMINIOS_DADOS_TITULAR_KEY;
  process.env.DOMINIOS_DADOS_TITULAR_KEY = randomBytes(32).toString("base64");
  try {
    return callback();
  } finally {
    if (anterior === undefined) delete process.env.DOMINIOS_DADOS_TITULAR_KEY;
    else process.env.DOMINIOS_DADOS_TITULAR_KEY = anterior;
  }
}

test("cifra e decifra os dados sem alterar os campos validados", () => {
  comChave(() => {
    const cifrado = cifrarDadosTitular(dados);
    assert.equal(typeof cifrado, "string");
    assert.equal(cifrado.startsWith("v1."), true);
    assert.deepEqual(decifrarDadosTitular(cifrado), dados);
    assert.equal(cifrado.includes("ana@example.pt"), false);
    assert.equal(cifrado.includes("123456789"), false);
  });
});

test("usa IV aleatório e produz ciphertexts diferentes para o mesmo titular", () => {
  comChave(() => {
    const primeiro = cifrarDadosTitular(dados);
    const segundo = cifrarDadosTitular(dados);
    assert.notEqual(primeiro, segundo);
    assert.deepEqual(decifrarDadosTitular(primeiro), dados);
    assert.deepEqual(decifrarDadosTitular(segundo), dados);
  });
});

test("rejeita alterações aos dados cifrados", () => {
  comChave(() => {
    const cifrado = cifrarDadosTitular(dados);
    const partes = cifrado.split(".");
    partes[2] = (partes[2][0] === "A" ? "B" : "A") + partes[2].slice(1);
    assert.throws(() => decifrarDadosTitular(partes.join(".")), /não foi possível validar/i);
  });
});

test("rejeita dados inválidos antes de os cifrar", () => {
  comChave(() => {
    assert.throws(
      () => cifrarDadosTitular({ ...dados, email: "email-inválido" }),
      /email inválido/i,
    );
    assert.throws(
      () => cifrarDadosTitular({ ...dados, telefone: { ...dados.telefone, indicativoPais: "351" } }),
      /indicativo telefónico/i,
    );
  });
});

test("falha em modo fechado quando a chave não está configurada ou é inválida", () => {
  const anterior = process.env.DOMINIOS_DADOS_TITULAR_KEY;
  try {
    delete process.env.DOMINIOS_DADOS_TITULAR_KEY;
    assert.throws(() => cifrarDadosTitular(dados), /falta configurar/i);
    process.env.DOMINIOS_DADOS_TITULAR_KEY = "chave-invalida";
    assert.throws(() => cifrarDadosTitular(dados), /32 bytes/i);
  } finally {
    if (anterior === undefined) delete process.env.DOMINIOS_DADOS_TITULAR_KEY;
    else process.env.DOMINIOS_DADOS_TITULAR_KEY = anterior;
  }
});
