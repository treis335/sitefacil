import assert from "node:assert/strict";
import test from "node:test";
import { prepararAlteracoesDns } from "../src/lib/dominios/dnsChangePlan.ts";

const preCondicoes = {
  dominioRegistado: true,
  titularConfirmado: true,
  zonaAtivaNoFornecedor: true,
  delegacaoConfirmada: true,
  dominioPrincipalAssociadoAVercel: true,
  wwwAssociadoAVercel: true,
};

function plano(hosts, zona = "ativa") {
  return { dominio: "exemplo.pt", zona, pronto: false, hosts };
}

function host(hostname, registos) {
  return { hostname, verificacaoVercel: "pendente", pronto: false, registos };
}

test("prepara apenas registos em falta, sem gerar operações destrutivas", () => {
  const resultado = prepararAlteracoesDns(plano([
    host("@", [
      { hostname: "@", tipo: "A", valor: "192.0.2.10", estado: "adicionar" },
    ]),
    host("www", [
      { hostname: "www", tipo: "CNAME", valor: "cname.vercel-dns.com", estado: "ja_configurado" },
    ]),
  ]), preCondicoes);

  assert.deepEqual(resultado, {
    permitido: true,
    motivo: [],
    adicionar: [{ hostname: "@", type: "A", value: "192.0.2.10" }],
  });
  assert.equal("atualizar" in resultado, false);
  assert.equal("eliminar" in resultado, false);
});

test("bloqueia qualquer conflito sem propor alterações parciais", () => {
  const resultado = prepararAlteracoesDns(plano([
    host("@", [
      { hostname: "@", tipo: "A", valor: "192.0.2.10", estado: "adicionar" },
    ]),
    host("www", [
      { hostname: "www", tipo: "CNAME", valor: "cname.vercel-dns.com", estado: "conflito" },
    ]),
  ]), preCondicoes);

  assert.equal(resultado.permitido, false);
  assert.deepEqual(resultado.adicionar, []);
  assert.match(resultado.motivo.join(" "), /conflito/);
});

test("bloqueia se faltar qualquer precondição de segurança", () => {
  const resultado = prepararAlteracoesDns(plano([
    host("@", [{ hostname: "@", tipo: "A", valor: "192.0.2.10", estado: "adicionar" }]),
    host("www", [{ hostname: "www", tipo: "CNAME", valor: "cname.vercel-dns.com", estado: "adicionar" }]),
  ]), { ...preCondicoes, delegacaoConfirmada: false });

  assert.equal(resultado.permitido, false);
  assert.deepEqual(resultado.adicionar, []);
  assert.match(resultado.motivo.join(" "), /delegação pública/);
});

test("bloqueia zona que não esteja explicitamente ativa", () => {
  const resultado = prepararAlteracoesDns(plano([
    host("@", [{ hostname: "@", tipo: "A", valor: "192.0.2.10", estado: "adicionar" }]),
    host("www", [{ hostname: "www", tipo: "CNAME", valor: "cname.vercel-dns.com", estado: "adicionar" }]),
  ], "nao_confirmada"), preCondicoes);

  assert.equal(resultado.permitido, false);
  assert.deepEqual(resultado.adicionar, []);
});

test("não aceita valores vazios nem tipos fora de A/CNAME", () => {
  const resultado = prepararAlteracoesDns(plano([
    host("@", [{ hostname: "@", tipo: "A", valor: "", estado: "adicionar" }]),
    host("www", [{ hostname: "www", tipo: "CNAME", valor: "cname.vercel-dns.com", estado: "adicionar" }]),
  ]), preCondicoes);

  assert.equal(resultado.permitido, false);
  assert.deepEqual(resultado.adicionar, []);
  assert.match(resultado.motivo.join(" "), /incompleto/);
});
