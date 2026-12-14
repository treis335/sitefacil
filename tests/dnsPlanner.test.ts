import assert from "node:assert/strict";
import test from "node:test";
import { planearDnsVercel } from "../src/lib/dominios/dnsPlanner.ts";

const dominio = "exemplo.pt";

function configuracao(ip: string[] = ["192.0.2.10"], cname: string[] = ["cname.vercel-dns.com"]) {
  return {
    acceptedChallenges: ["dns-01"],
    configuredBy: "A" as const,
    recommendedIPv4: ip.map((value) => ({ rank: "recommended", value })),
    recommendedCNAME: cname.map((value) => ({ rank: "recommended", value })),
    misconfigured: false,
  };
}

function zona(records: Array<{ name: string; type: string; value: string }>, active: boolean | number = true) {
  return { id: 1, name: dominio, active, records };
}

test("planeia apenas os registos em falta e não toca em registos de email", () => {
  const plano = planearDnsVercel(
    dominio,
    zona([
      { name: "@", type: "MX", value: "mail.exemplo.pt" },
      { name: "@", type: "TXT", value: "v=spf1 include:mail.example -all" },
    ]),
    configuracao(),
    configuracao(),
  );

  assert.equal(plano.zona, "ativa");
  assert.equal(plano.pronto, false);
  assert.deepEqual(plano.hosts[0].registos.map((r) => r.estado), ["adicionar"]);
  assert.deepEqual(plano.hosts[1].registos.map((r) => r.estado), ["adicionar"]);
});

test("considera pronto quando A e CNAME coincidem e preserva MX, TXT e CAA", () => {
  const plano = planearDnsVercel(
    dominio,
    zona([
      { name: "@", type: "A", value: "192.0.2.10" },
      { name: "@", type: "MX", value: "mail.exemplo.pt" },
      { name: "@", type: "TXT", value: "google-site-verification=abc" },
      { name: "@", type: "CAA", value: "0 issue letsencrypt.org" },
      { name: "www", type: "CNAME", value: "cname.vercel-dns.com" },
    ]),
    configuracao(),
    configuracao(),
  );

  assert.equal(plano.pronto, true);
  assert.deepEqual(plano.hosts[0].registos.map((r) => r.estado), ["ja_configurado"]);
  assert.deepEqual(plano.hosts[1].registos.map((r) => r.estado), ["ja_configurado"]);
});

test("assinala conflito em vez de substituir registos web existentes", () => {
  const plano = planearDnsVercel(
    dominio,
    zona([
      { name: "@", type: "AAAA", value: "2001:db8::1" },
      { name: "www", type: "TXT", value: "prova-terceiro" },
    ]),
    configuracao(),
    configuracao(),
  );

  assert.equal(plano.pronto, false);
  assert.equal(plano.hosts[0].registos[0].estado, "conflito");
  assert.equal(plano.hosts[1].registos[0].estado, "conflito");
});

test("não considera uma zona inativa ou não confirmada como pronta", () => {
  const inativa = planearDnsVercel(dominio, zona([], false), configuracao(), configuracao());
  const naoConfirmada = planearDnsVercel(
    dominio,
    { id: 1, name: dominio, records: [] },
    configuracao(),
    configuracao(),
  );

  assert.equal(inativa.zona, "inativa");
  assert.equal(naoConfirmada.zona, "nao_confirmada");
  assert.equal(inativa.pronto, false);
  assert.equal(naoConfirmada.pronto, false);
});

test("rejeita domínios fora das extensões suportadas", () => {
  assert.throws(
    () => planearDnsVercel("exemplo.net", zona([]), configuracao(), configuracao()),
    /Domínio inválido/,
  );
});
