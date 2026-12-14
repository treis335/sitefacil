import assert from "node:assert/strict";
import test from "node:test";
import { erroSlugDuplicado, slugAlternativo, slugify, subdominioValido } from "../src/lib/subdominio.ts";

test("gera alternativa válida para nomes curtos", () => {
  const slug = slugAlternativo("ab", "a1b2c3d4");
  assert.equal(slug, "site-a1b2c3d4");
  assert.equal(subdominioValido(slug), true);
});

test("normaliza nomes e limita o endereço gerado", () => {
  const slug = slugAlternativo("A Minha Empresa com um Nome Muito Comprido", "0123abcd");
  assert.equal(slug, "a-minha-empresa-com-um-nome-muito-0123abcd");
  assert.ok(slug.length <= 40);
  assert.equal(subdominioValido(slug), true);
});

test("mantém o nome reservado protegido ao gerar uma alternativa", () => {
  const slug = slugAlternativo("admin", "deadbeef");
  assert.equal(slug, "admin-deadbeef");
  assert.equal(subdominioValido(slug), true);
});

test("identifica conflitos de unicidade da base de dados", () => {
  assert.equal(erroSlugDuplicado(new Error("duplicate key value violates unique constraint sites_slug_key")), true);
  assert.equal(erroSlugDuplicado(new Error("23505")), true);
  assert.equal(erroSlugDuplicado(new Error("connection timeout")), false);
});

test("normalização de nomes continua determinística", () => {
  assert.equal(slugify("Café & Oficina"), "cafe-oficina");
});
