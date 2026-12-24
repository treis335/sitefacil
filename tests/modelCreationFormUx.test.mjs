import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/Comprar.tsx", "utf8");

test("o formulário orienta o preenchimento dos dados essenciais", () => {
  assert.match(source, /placeholder="Ex\.\: Oficina do João"/);
  assert.match(source, /autoComplete="organization"/);
  assert.match(source, /autoComplete="address-level2"/);
  assert.match(source, /inputMode="tel" autoComplete="tel"/);
});

test("os serviços têm limite e contador acessível", () => {
  assert.ok(source.includes('maxLength={1200} aria-describedby="servicos-info"'));
  assert.match(source, /id="servicos-info" aria-live="polite"/);
});

test("a etapa de pré-visualização explica que ainda não há pagamento", () => {
  assert.match(source, /Pré-visualizar site/);
  assert.match(source, /Ainda não há pagamento nem publicação/);
});


test("a disponibilidade do endereço é anunciada e exposta aos leitores de ecrã", () => {
  assert.ok(source.includes('aria-invalid={!!estEnd && estEnd !== "livre" && estEnd !== "erro" && estEnd !== "a ver"}'));
  assert.ok(source.includes('aria-busy={estEnd === "a ver"}'));
  assert.ok(source.includes('id="end-info" role="status" aria-live="polite"'));
  assert.ok(source.includes("Personalizar endereço"));
  assert.ok(source.includes("<b>{urlEndereco}</b>"));
  assert.doesNotMatch(source, /Endereço do seu site <small>Este será o endereço público/);
});
