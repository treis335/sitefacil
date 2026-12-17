import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const config = ler("src/lib/config.ts");
const footer = ler("src/components/Rodape.tsx");
const privacy = ler("src/app/privacidade/page.tsx");
const terms = ler("src/app/termos/page.tsx");
const cookies = ler("src/app/cookies/page.tsx");
const layout = ler("src/components/PaginaLegal.tsx");

test("o rodapé não publica placeholders de identidade ou contacto", () => {
  assert.ok(footer.includes("IDENTIFICACAO_PENDENTE ?"));
  assert.ok(footer.includes("Identificação legal e contacto de suporte em preparação"));
  assert.ok(footer.includes("EMPRESA.email"));
  assert.ok(footer.includes("EMPRESA.nif"));
  assert.ok(config.includes('nome: "[NOME DA EMPRESA]"'));
});

test("Privacidade e Termos não expõem dados fictícios", () => {
  assert.ok(privacy.includes("IDENTIFICACAO_PENDENTE ?"));
  assert.ok(privacy.includes("identificação da entidade responsável"));
  assert.doesNotMatch(privacy, /\[NOME DA EMPRESA\]|\[NIF\]|\[MORADA\]|\[EMAIL DE CONTACTO\]/);
  assert.ok(terms.includes("IDENTIFICACAO_PENDENTE"));
  assert.ok(terms.includes("A denominação legal"));
  assert.doesNotMatch(terms, /\[NOME DA EMPRESA\]|\[NIF\]|\[MORADA\]|\[EMAIL DE CONTACTO\]/);
});

test("a publicação legal continua bloqueada até aprovação expressa do advogado", () => {
  assert.ok(config.includes("export const LEGAL_REVISAO_APROVADA = false;"));
  assert.ok(config.includes("export const LEGAL_PENDENTE = IDENTIFICACAO_PENDENTE || !LEGAL_REVISAO_APROVADA;"));
  for (const source of [privacy, terms, cookies]) {
    assert.ok(source.includes("robots: LEGAL_PENDENTE ? { index: false, follow: false }"));
  }
  assert.ok(layout.includes("LEGAL_REVISAO_APROVADA"));
  assert.ok(layout.includes("sujeito a revisão por advogado"));
});

test("os Termos cobrem direitos de consumidores, conteúdo ilegal e responsabilidade não excluível", () => {
  for (const phrase of [
    "Direito de livre resolução e conformidade do serviço digital",
    "Reclamações sobre conteúdo e direitos de terceiros",
    "Limitação de responsabilidade",
    "não pode ser limitada ou excluída por disposição contratual",
    "Na medida permitida pela lei aplicável, o cliente compromete-se a indemnizar o SiteFácil",
    "Resolução alternativa de litígios e Livro de Reclamações"
  ]) assert.ok(terms.includes(phrase), "Falta nos Termos: " + phrase);
  assert.doesNotMatch(terms, /PRECO\s*\}|RENOVACAO\s*\}/);
});

test("a Política de Cookies separa cookies de armazenamento local e reflete os identificadores do código", () => {
  for (const name of ["sf_consent", "sf_ref", "sf_admin", "sf_next", "sb-<project-ref>-auth-token"]) {
    assert.ok(cookies.includes(name), `Falta o cookie ${name}`);
  }
  for (const name of ["sf_u", "sf_instalar_dispensado", "sessionStorage", "IndexedDB", "Cache Storage"]) {
    assert.ok(cookies.includes(name), `Falta o armazenamento ${name}`);
  }
  assert.ok(cookies.includes("Sem expiração automática para rascunhos abandonados"));
  assert.ok(cookies.includes("Não guarda HTML de páginas, respostas de API"));
  assert.doesNotMatch(cookies, /\["sf_rascunho_\*",\s*"Essencial"/);
  assert.ok(cookies.includes("Não identificámos Google Analytics"));
  assert.ok(ler("src/components/Consentimento.tsx").includes("manter a sessão, guardar preferências"));
  assert.ok(ler("src/components/Consentimento.tsx").includes("Com a sua autorização, guardamos também o código de parceiro"));
});

test("o consentimento expira após 12 meses e não é renovado em cada visita", () => {
  const consentimento = ler("src/components/Consentimento.tsx");
  assert.ok(consentimento.includes("DURACAO_CONSENTIMENTO_MS = 365 * 24 * 60 * 60 * 1000"));
  assert.ok(consentimento.includes("expiraEm <= Date.now()"));
  assert.ok(consentimento.includes("localStorage.removeItem(\"sf_consent\")"));
  assert.ok(consentimento.includes("Max-Age=0"));
  assert.ok(consentimento.includes("não prolongar a validade") || consentimento.includes("Não prolongar a validade"));
  assert.ok(consentimento.includes("Math.floor((expiraEm - Date.now()) / 1000)"));
  assert.ok(consentimento.includes("localStorage.setItem(\"sf_consent\", JSON.stringify(registo))"));
  assert.ok(cookies.includes("não é renovado em visitas posteriores"));
  assert.ok(cookies.includes("volta a pedir consentimento"));
});

test("o Livro de Reclamações continua visível no rodapé", () => {
  assert.ok(footer.includes("https://www.livroreclamacoes.pt"));
  assert.ok(footer.includes('aria-label="Legal"'));
});
