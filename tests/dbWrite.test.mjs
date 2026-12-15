import assert from "node:assert/strict";
import test from "node:test";
import { gravarEstrito } from "../src/lib/dbWrite.ts";

test("guarda o payload completo numa única tentativa", async () => {
  const payload = { slug: "oficina-centro", nome: "Oficina Centro", tiktok: "@oficina" };
  let chamadas = 0;
  const resultado = await gravarEstrito(async (recebido) => {
    chamadas += 1;
    assert.deepEqual(recebido, payload);
    return { data: { id: "site-1" }, error: null };
  }, payload);
  assert.deepEqual(resultado, { id: "site-1" });
  assert.equal(chamadas, 1);
  assert.deepEqual(payload, { slug: "oficina-centro", nome: "Oficina Centro", tiktok: "@oficina" });
});

test("propaga erros de coluna ausente sem remover campos nem repetir a escrita", async () => {
  const payload = { slug: "oficina-centro", nome: "Oficina Centro", tiktok: "@oficina" };
  let chamadas = 0;
  await assert.rejects(
    gravarEstrito(async (recebido) => {
      chamadas += 1;
      assert.deepEqual(recebido, payload);
      return { data: null, error: { message: "Could not find the 'tiktok' column" } };
    }, payload),
    /Could not find the 'tiktok' column/,
  );
  assert.equal(chamadas, 1);
  assert.deepEqual(payload, { slug: "oficina-centro", nome: "Oficina Centro", tiktok: "@oficina" });
});

test("não converte resultado vazio sem erro numa falsa falha de schema", async () => {
  const resultado = await gravarEstrito(async () => ({ data: null, error: null }), {});
  assert.equal(resultado, null);
});
