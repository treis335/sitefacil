import test from "node:test";
import assert from "node:assert/strict";
import { construirPayloadAdicionarDnsOpenprovider } from "../src/lib/dominios/openproviderDnsUpdate.ts";

const zona = { id: 123, name: "exemplo.pt", active: true };
const planoBase = {
  dominio: "exemplo.pt",
  zona: "ativa",
  pronto: false,
  hosts: [
    { hostname: "@", verificacaoVercel: "pendente", pronto: false, registos: [
      { hostname: "@", tipo: "A", valor: "76.76.21.21", estado: "adicionar" },
    ] },
    { hostname: "www", verificacaoVercel: "pendente", pronto: false, registos: [
      { hostname: "www", tipo: "CNAME", valor: "cname.vercel-dns.com", estado: "adicionar" },
    ] },
  ],
};

test("constrói apenas adições para apex e www", () => {
  const resultado = construirPayloadAdicionarDnsOpenprovider(planoBase as never, zona);
  assert.deepEqual(resultado.registos, [
    { hostname: "@", type: "A", value: "76.76.21.21" },
    { hostname: "www", type: "CNAME", value: "cname.vercel-dns.com" },
  ]);
  assert.deepEqual(resultado.payload.records.add, [
    { name: "exemplo.pt", ttl: 900, type: "A", value: "76.76.21.21" },
    { name: "www.exemplo.pt", ttl: 900, type: "CNAME", value: "cname.vercel-dns.com" },
  ]);
  assert.equal("update" in resultado.payload.records, false);
  assert.equal("delete" in resultado.payload.records, false);
});

test("ignora registos já configurados e não cria alterações vazias", () => {
  const plano = structuredClone(planoBase);
  plano.hosts[0].registos[0].estado = "ja_configurado";
  plano.hosts[1].registos[0].estado = "ja_configurado";
  const resultado = construirPayloadAdicionarDnsOpenprovider(plano as never, zona);
  assert.deepEqual(resultado.registos, []);
  assert.deepEqual(resultado.payload.records.add, []);
});

test("bloqueia conflitos e zonas não confirmadas", () => {
  const conflito = structuredClone(planoBase);
  conflito.hosts[1].registos[0].estado = "conflito";
  assert.throws(() => construirPayloadAdicionarDnsOpenprovider(conflito as never, zona));
  assert.throws(() => construirPayloadAdicionarDnsOpenprovider(planoBase as never, { ...zona, active: false }));
  assert.throws(() => construirPayloadAdicionarDnsOpenprovider(planoBase as never, { ...zona, name: "outro.pt" }));
});

test("bloqueia CNAME no apex e registos duplicados", () => {
  const cnameApex = structuredClone(planoBase);
  cnameApex.hosts[0].registos[0].tipo = "CNAME";
  assert.throws(() => construirPayloadAdicionarDnsOpenprovider(cnameApex as never, zona));
  const duplicado = structuredClone(planoBase);
  duplicado.hosts[1].registos[0].valor = "76.76.21.21";
  duplicado.hosts[1].registos[0].tipo = "A";
  duplicado.hosts[1].registos[0].hostname = "@";
  assert.throws(() => construirPayloadAdicionarDnsOpenprovider(duplicado as never, zona));
});
