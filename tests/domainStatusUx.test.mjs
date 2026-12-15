import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const conta = readFileSync(new URL("../src/lib/conta.ts", import.meta.url), "utf8");
const cartao = readFileSync(new URL("../src/components/SiteCard.tsx", import.meta.url), "utf8");
const detalhe = readFileSync(new URL("../src/app/conta/sites/[id]/page.tsx", import.meta.url), "utf8");

test("os estados de domínio têm rótulos e níveis visuais centralizados", () => {
  for (const estado of ["ativo", "validacao_pendente", "registado", "a_configurar", "renovacao_pendente", "expirado", "falhado", "a_registar"]) {
    assert.ok(conta.includes(`${estado}:`), `Falta mapear o estado ${estado}`);
  }
  assert.ok(conta.includes('return estados[estado] ?? { rotulo: "Em processamento"'));
});

test("cartões e detalhe usam a mesma apresentação do estado do domínio", () => {
  assert.ok(cartao.includes("estadoDominio(s.dominios[0].estado).rotulo"));
  assert.ok(detalhe.includes("const { rotulo, tom } = estadoDominio(estado);"));
});
