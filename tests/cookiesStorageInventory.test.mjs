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
const admin = ler("src/lib/admin.ts");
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

  for (const mechanism of ["sessionStorage", "IndexedDB", "localStorage", "cookie HttpOnly"]) {
    assert.ok(policy.includes(mechanism), "Falta documentar o mecanismo: " + mechanism);
  }
});

test("a referência de parceiro só é persistida e enviada com consentimento explícito", () => {
  assert.ok(consent.includes('if (c === "all")'));
  assert.ok(consent.includes("if (tudo && pendente)"));
  assert.ok(referralApi.includes("body.consentimento !== true"));
  assert.ok(referralApi.includes('cookieStore.get("sf_consent")?.value !== "all"'));
  assert.ok(referralApi.includes("30 * 24 * 60 * 60"));
  assert.ok(middleware.includes("A referência de parceiro só é guardada depois de consentimento explícito"));
});

test("a referência de parceiro não é duplicada em armazenamento local", () => {
  assert.ok(!buy.includes("localStorage"));
  assert.ok(buy.includes("ref: lerRef") === false);
  assert.ok(!consent.includes('localStorage.setItem("sf_ref"'));
  assert.ok(consent.includes("sincronizarReferencia(ref)"));
});

test("cache do perfil, preferência de instalação e sessão de administração têm finalidade/duração documentadas", () => {
  assert.ok(profileCache.includes('const CHAVE = "sf_u"'));
  assert.ok(profileCache.includes("function lerCachePerfil()"));
  assert.ok(profileCache.includes("typeof raw.nome !== \"string\""));
  assert.ok(profileCache.includes("!Number.isSafeInteger(raw.t)"));
  assert.ok(profileCache.includes("idade >= 120_000"));
  assert.ok(profileCache.includes("const consentido = preferenciasAceites()"));
  assert.ok(profileCache.includes("if (consentido) { try { localStorage.setItem(CHAVE"));
  assert.ok(installPrompt.includes("if (preferenciasAceites()) { try { localStorage.setItem(CHAVE"));
  assert.ok(profileCache.includes('localStorage.removeItem(CHAVE)'));
  assert.ok(installPrompt.includes('const CHAVE = "sf_instalar_dispensado"'));
  assert.ok(installPrompt.includes('localStorage.setItem(CHAVE, "1")'));
  assert.ok(admin.includes('cookieStore.get("sf_admin")'));
  assert.ok(admin.includes("tokenAdmin()"));
  assert.ok(policy.includes("7 dias"));
  assert.ok(policy.includes("só com «Aceitar»"));
  assert.ok(consent.includes("limparPreferenciasOpcionais()"));
});

test("rascunhos de compra são divididos entre sessionStorage e IndexedDB e removidos após pagamento", () => {
  assert.ok(buy.includes("sessionStorage.getItem(chave)"));
  assert.ok(buy.includes("sessionStorage.setItem(chave"));
  assert.ok(draftDb.includes('const BD = "sf_rascunho", LOJA = "imagens"'));
  assert.ok(success.includes("sessionStorage.removeItem(chave)"));
  assert.ok(success.includes("guardarRascunho(chave, null)"));
});

test("a política distingue imagens externas de cookies/analytics de terceiros", () => {
  assert.ok(policy.includes("Não usamos cookies de publicidade"));
  assert.ok(policy.includes("ferramentas de análise de terceiros"));
  assert.ok(policy.includes("Algumas imagens dos modelos"));
});
