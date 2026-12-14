import test from "node:test";
import assert from "node:assert/strict";
import { fingerprintDnsOperacao, validarRegistosDnsOperacao } from "../src/lib/dominios/dnsOperationPlan.ts";

test("valida destinos A e CNAME e normaliza nomes", () => {
  assert.deepEqual(
    validarRegistosDnsOperacao([
      { hostname: "@", type: "A", value: "76.76.21.21" },
      { hostname: "www", type: "CNAME", value: "cname.vercel-dns.com." },
    ]),
    [
      { hostname: "@", type: "A", value: "76.76.21.21" },
      { hostname: "www", type: "CNAME", value: "cname.vercel-dns.com" },
    ],
  );
});

test("rejeita IPv6 num registo A e CNAME inválido", () => {
  assert.throws(() => validarRegistosDnsOperacao([
    { hostname: "@", type: "A", value: "2001:db8::1" },
  ]));
  assert.throws(() => validarRegistosDnsOperacao([
    { hostname: "www", type: "CNAME", value: "não-é-um-host" },
  ]));
});

test("rejeita hosts, tipos e valores duplicados", () => {
  assert.throws(() => validarRegistosDnsOperacao([
    { hostname: "mail", type: "A", value: "76.76.21.21" },
  ] as never));
  assert.throws(() => validarRegistosDnsOperacao([
    { hostname: "@", type: "MX", value: "mail.example.com" },
  ] as never));
  assert.throws(() => validarRegistosDnsOperacao([
    { hostname: "@", type: "A", value: "76.76.21.21" },
    { hostname: "@", type: "A", value: "76.76.21.21" },
  ]));
});

test("fingerprint é independente da ordem e da capitalização", () => {
  const a = [
    { hostname: "@", type: "A", value: "76.76.21.21" },
    { hostname: "www", type: "CNAME", value: "CNAME.VERCEL-DNS.COM." },
  ] as const;
  const b = [...a].reverse().map((item) => ({ ...item, value: item.value.toLowerCase() }));
  assert.equal(fingerprintDnsOperacao([...a]), fingerprintDnsOperacao(b));
  assert.match(fingerprintDnsOperacao([...a]), /^[a-f0-9]{64}$/);
});
