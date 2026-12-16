import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const consent = ler("src/components/Consentimento.tsx");
const referralApi = ler("src/app/api/parceiro/referencia/route.ts");
const profileCache = ler("src/components/TopoConta.tsx");
const installPrompt = ler("src/components/InstalarApp.tsx");
const createSite = ler("src/app/api/sites/route.ts");

test("o cookie é a única fonte persistente da escolha de consentimento", () => {
  const helper = consent.slice(
    consent.indexOf("const consentimentoAtual"),
    consent.indexOf("const cookieConsentimento"),
  );
  assert.ok(helper.includes("document.cookie"));
  assert.ok(!helper.includes("localStorage"));
  assert.ok(consent.includes("cookieConsentimento(tudo ? \"all\" : \"essencial\")"));
  assert.ok(!consent.includes('localStorage.setItem("sf_consent"'));
});

test("se não existir cookie válido, o banner aparece; a escolha grava o cookie mesmo sem localStorage", () => {
  const helper = consent.slice(
    consent.indexOf("const consentimentoAtual"),
    consent.indexOf("const cookieConsentimento"),
  );
  assert.ok(helper.includes("catch { return null; }"));
  assert.ok(consent.includes("if (!c) setVer(true)"));
  const escolher = consent.slice(consent.indexOf("async function escolher"), consent.indexOf("if (!ver) return null"));
  assert.ok(escolher.indexOf("cookieConsentimento(tudo ?") >= 0);
  assert.ok(!escolher.includes("localStorage"));
});

test("preferências locais opcionais só são persistidas com consentimento all", () => {
  assert.ok(profileCache.includes("const consentido = preferenciasAceites()"));
  assert.ok(profileCache.includes("if (consentido)"));
  assert.ok(installPrompt.includes("if (preferenciasAceites())"));
  assert.ok(installPrompt.includes('localStorage.setItem(CHAVE, "1")'));
});

test("escolher só essenciais elimina imediatamente as preferências locais opcionais", () => {
  assert.ok(consent.includes("const limparPreferenciasOpcionais"));
  const escolher = consent.slice(consent.indexOf("async function escolher"), consent.indexOf("if (!ver) return null"));
  assert.ok(escolher.includes("limparPreferenciasOpcionais()"));
  assert.ok(consent.includes('localStorage.removeItem("sf_u")'));
  assert.ok(consent.includes('localStorage.removeItem("sf_instalar_dispensado")'));
});

test("a referência de parceiro é guardada exclusivamente no cookie HttpOnly após consentimento", () => {
  assert.ok(referralApi.includes('cookieStore.get("sf_consent")?.value !== "all"'));
  assert.ok(referralApi.includes("30 * 24 * 60 * 60"));
  assert.ok(createSite.includes('cookieStore.get("sf_ref")?.value ?? ""'));
  assert.ok(!createSite.includes("b.ref"));
  assert.ok(!consent.includes('localStorage.setItem("sf_ref"'));
});

test("uma resposta de cache em voo volta a confirmar o consentimento antes de gravar", () => {
  const branch = profileCache.slice(
    profileCache.indexOf("const memoria = cacheMemoria.current"),
    profileCache.indexOf("fetch(\"/api/auth/eu\""),
  );
  const resposta = profileCache.slice(
    profileCache.indexOf('fetch("/api/auth/eu"'),
    profileCache.indexOf("\n  }, [rota]);"),
  );
  assert.ok(branch.includes("consentido && preferenciasAceites()"));
  assert.ok(resposta.includes("consentido && preferenciasAceites()"));
});
