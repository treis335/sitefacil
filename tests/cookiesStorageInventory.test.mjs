import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const policy = ler("src/app/cookies/page.tsx");
const consent = ler("src/components/Consentimento.tsx");
const referralApi = ler("src/app/api/parceiro/referencia/route.ts");
const buy = ler("src/components/Comprar.tsx");
const profileCache = ler("src/components/TopoConta.tsx");
const installPrompt = ler("src/components/InstalarApp.tsx");
const draftDb = ler("src/lib/rascunhoImagens.ts");
const middleware = ler("src/middleware.ts");
const admin = ler("src/app/admin/acoes.ts");
const success = ler("src/components/Sucesso.tsx");

test("a política identifica os cookies e os mecanismos de armazenamento efetivamente usados", () => {
  for (const name of [
    "sb-*-auth-token",
    "sf_consent",
    "sf_admin",
    "sf_ref",
    "sf_u",
    "sf_instalar_dispensado",
    "sf_rascunho_<tipo>",
    "sf_rascunho (IndexedDB)",
  ]) assert.ok(policy.includes(name), "Falta documentar o item: " + name);

  assert.ok(policy.includes("sessionStorage"));
  assert.ok(policy.includes("IndexedDB"));
  assert.ok(policy.includes("localStorage"));
  assert.ok(policy.includes("cookie HttpOnly"));
});

test("a referência de parceiro só é persistida e enviada com consentimento explícito", () => {
  assert.ok(consent.includes('localStorage.getItem("sf_consent")'));
  assert.ok(consent.includes('if (c === "all")'));
  assert.ok(consent.includes("if (tudo && pendente)"));
  assert.ok(consent.includes('localStorage.removeItem("sf_ref")'));
  assert.ok(referralApi.includes("body.consentimento !== true"));
  assert.ok(referralApi.includes('cookieStore.get("sf_consent")?.value !== "all"'));
  assert.ok(referralApi.includes("30 * 24 * 60 * 60"));
});

test("a referência local expirada ou inválida é apagada antes de ser usada", () => {
  assert.ok(buy.includes('localStorage.getItem("sf_consent") !== "all"'));
  assert.ok(buy.includes("Date.now() - r.t"));
  assert.ok(buy.includes("idade >= 30 * 864e5"));
  assert.ok(buy.includes("!Number.isSafeInteger(r.t)"));
  assert.ok(buy.includes('localStorage.removeItem("sf_ref")'));
});

test("cache do perfil, preferência de instalação e sessão de administração têm finalidade/duração documentadas", () => {
  assert.ok(profileCache.includes('const CHAVE = "sf_u"'));
  assert.ok(profileCache.includes("Date.now() - cache.t < 120_000"));
  assert.ok(profileCache.includes('localStorage.removeItem(CHAVE)'));
  assert.ok(installPrompt.includes('const CHAVE = "sf_instalar_dispensado"'));
  assert.ok(installPrompt.includes('localStorage.setItem(CHAVE, "1")'));
  assert.ok(admin.includes('cookieStore.set("sf_admin"'));
  assert.ok(admin.includes("maxAge: 60 * 60 * 24 * 7"));
  assert.ok(policy.includes("7 dias"));
});

test("rascunhos de compra são divididos entre sessionStorage e IndexedDB e removidos após pagamento", () => {
  assert.ok(buy.includes("sessionStorage.getItem(chave)"));
  assert.ok(buy.includes("sessionStorage.setItem(chave"));
  assert.ok(draftDb.includes('const BD = "sf_rascunho"'));
  assert.ok(draftDb.includes('const BD = "sf_rascunho", LOJA = "imagens"'));
  assert.ok(success.includes("sessionStorage.removeItem(chave)"));
  assert.ok(success.includes("guardarRascunho(chave, null)"));
});

test("a política não afirma que existem analytics ou publicidade de terceiros", () => {
  assert.ok(policy.includes("Não usamos cookies de publicidade"));
  assert.ok(policy.includes("nem ferramentas de análise de terceiros"));
  assert.ok(policy.includes("Algumas imagens dos modelos"));
  assert.ok(middleware.includes("/conta"));
});
