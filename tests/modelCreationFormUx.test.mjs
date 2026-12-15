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
