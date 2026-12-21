import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const gallery = readFileSync("src/components/EstilosPorAtividade.tsx", "utf8");
const thumbnail = readFileSync("src/components/Miniatura.tsx", "utf8");
const lazy = readFileSync("src/components/MiniLazy.tsx", "utf8");

test("a galeria monta imediatamente apenas as duas primeiras montras", () => {
  assert.match(gallery, /atividades\.map\(\(tipo, index\) =>/);
  assert.match(gallery, /priority=\{index < 2\}/);
  assert.match(thumbnail, /priority\?: boolean/);
  assert.match(thumbnail, /priority=\{priority\}/);
  assert.match(lazy, /useState\(priority\)/);
});

test("os restantes previews desktop são montados progressivamente perto do viewport", () => {
  assert.match(lazy, /new IntersectionObserver/);
  assert.match(lazy, /rootMargin: desktop \? "650px" : "300px"/);
  assert.match(lazy, /if \(!el \|\| priority\) return/);
  assert.match(lazy, /io\.disconnect\(\)/);
  assert.doesNotMatch(lazy, /if \(window\.matchMedia\("\(min-width: 761px\)"\)\.matches\)\s*\{\s*setLigada\(true\)/);
});
