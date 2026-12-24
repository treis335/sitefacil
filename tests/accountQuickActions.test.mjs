import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/SiteCard.tsx", "utf8");

test("o cartão permite editar o site diretamente sem passar pelos detalhes", () => {
  assert.match(source, /href=\{\`\/conta\/sites\/\$\{s\.id\}\/editar\`\} className="btn btn-sm">Editar site/);
  assert.match(source, /href=\{\`\/conta\/sites\/\$\{s\.id\}\`\} className="psite-ver">Gerir detalhes/);
  assert.match(source, /className="psite-preview" aria-label=\{\`Ver detalhes de \$\{s\.dados\.nome\}\`\}/);
  assert.doesNotMatch(source, /<Link href=\{\`\/conta\/sites\/\$\{s\.id\}\`\} className="psite pcard">/);
});
