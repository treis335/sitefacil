import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("src/app/api/conta/exportar/route.ts", "utf8");

test("account export explicitly scopes every dataset to the authenticated user", () => {
  assert.match(source, /from\("perfis"\)[\s\S]*?\.eq\("id", u\.id\)/);
  assert.match(source, /from\("sites_donos"\)[\s\S]*?\.eq\("dono_id", u\.id\)/);
  assert.match(source, /from\("compras"\)[\s\S]*?\.eq\("dono_id", u\.id\)/);
  assert.match(source, /from\("pedidos_alteracao"\)[\s\S]*?\.eq\("autor_id", u\.id\)/);
});

test("account export fails closed if any source query fails", () => {
  assert.match(source, /if \(perfil\.error \|\| sites\.error \|\| compras\.error \|\| pedidos\.error\)/);
  assert.match(source, /status: 503/);
  assert.match(source, /Cache-Control.*private, no-store/);
});

test("unauthenticated account export response is never cacheable", () => {
  assert.match(source, /if \(!u\)[\s\S]*?status: 401, headers: \{ "Cache-Control": "private, no-store" \}/);
});
