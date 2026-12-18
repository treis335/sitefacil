import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/comprar/sucesso/page.tsx", "utf8");

test("payment success component is reset when the checkout session changes", () => {
  assert.match(page, /<Sucesso key=\{s\} sessao=\{s\} \/>/);
});
