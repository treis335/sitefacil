import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const consent = readFileSync(new URL("../src/components/Consentimento.tsx", import.meta.url), "utf8");
const referralApi = readFileSync(new URL("../src/app/api/parceiro/referencia/route.ts", import.meta.url), "utf8");

test("o cookie válido prevalece sobre uma preferência local antiga", () => {
  const helper = consent.slice(
    consent.indexOf("const consentimentoAtual"),
    consent.indexOf("const limparRefLocal"),
  );
  assert.ok(helper.indexOf("document.cookie") >= 0);
  assert.ok(helper.indexOf("localStorage.getItem(\"sf_consent\")") > helper.indexOf("document.cookie"));
  assert.ok(helper.includes('valor === "all" || valor === "essencial"'));
});

test("o banner é mostrado quando não existe uma preferência válida, mesmo sem localStorage", () => {
  const helper = consent.slice(
    consent.indexOf("const consentimentoAtual"),
    consent.indexOf("const limparRefLocal"),
  );
  assert.ok(helper.includes("catch { return null; }"));
  assert.ok(consent.includes("if (!c) setVer(true)"));
  assert.ok(consent.includes("cookieConsentimento(tudo ? \"all\" : \"essencial\")"));
  assert.ok(consent.indexOf("cookieConsentimento(tudo ?") > consent.indexOf("try { localStorage.setItem"));
});

test("a cópia local da referência é removida quando inválida ou expirada", () => {
  assert.ok(consent.includes("const limparRefExpirada"));
  assert.ok(consent.includes("idade >= 30 * 864e5"));
  assert.ok(consent.includes("limparRefExpirada();"));
  assert.ok(consent.includes("limparRefLocal();"));
});

test("o servidor só aceita referência se o cookie de consentimento for all", () => {
  assert.ok(referralApi.includes('cookieStore.get("sf_consent")?.value !== "all"'));
  assert.ok(referralApi.includes("É necessário autorizar esta preferência."));
});
