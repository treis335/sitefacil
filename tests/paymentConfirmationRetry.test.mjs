import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/Sucesso.tsx", "utf8");

test("payment confirmation offers a manual retry after automatic checks are exhausted", () => {
  assert.match(source, /const \[rever, setRever\] = useState\(0\)/);
  assert.match(source, /\[sessao, rever\]/);
  assert.match(source, /tentativas >= 20/);
  assert.match(source, /Voltar a verificar/);
});

test("an unconfirmed payment tells customers not to pay again and keeps account access", () => {
  assert.match(source, /Não pague outra vez/);
  assert.match(source, /href="\/conta"/);
});

test("transient status errors keep the bounded retry flow instead of ending the page early", () => {
  assert.doesNotMatch(source, /if \(falhou && !e\) return/);
  assert.match(source, /falhou && !e && !\/\^cs_\//);
});
