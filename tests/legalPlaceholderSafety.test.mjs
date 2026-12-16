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
  assert.ok(footer.includes("LEGAL_PENDENTE ?"));
  assert.ok(footer.includes("Identificação legal e contacto de suporte em preparação"));
  assert.ok(footer.includes("EMPRESA.email"));
  assert.ok(footer.includes("EMPRESA.nif"));
  assert.ok(config.includes('nome: "[NOME DA EMPRESA]"'));
});

test("Privacidade e Termos apresentam um aviso sem expor dados fictícios", () => {
  assert.ok(privacy.includes("LEGAL_PENDENTE ?"));
  assert.ok(privacy.includes("identificação da entidade responsável"));
  assert.doesNotMatch(privacy, /\[NOME DA EMPRESA\]|\[NIF\]|\[MORADA\]|\[EMAIL DE CONTACTO\]/);
  assert.ok(terms.includes("LEGAL_PENDENTE ?"));
  assert.ok(terms.includes("entidade responsável pela prestação do serviço"));
  assert.doesNotMatch(terms, /\[NOME DA EMPRESA\]|\[NIF\]|\[MORADA\]|\[EMAIL DE CONTACTO\]/);
});

test("rascunhos legais não são indexados enquanto a identidade estiver incompleta", () => {
  for (const source of [privacy, terms, cookies]) {
    assert.ok(source.includes("robots: LEGAL_PENDENTE ? { index: false, follow: false }"));
  }
  assert.ok(layout.includes("Texto em rascunho"));
  assert.ok(layout.includes("Os dados da empresa ainda não estão preenchidos."));
});

test("o Livro de Reclamações continua visível no rodapé", () => {
  assert.ok(footer.includes("https://www.livroreclamacoes.pt"));
  assert.ok(footer.includes('aria-label="Legal"'));
});
