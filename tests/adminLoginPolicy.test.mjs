import assert from "node:assert/strict";
import test from "node:test";
import {
  ADMIN_LOGIN_RATE_LIMIT,
  ADMIN_LOGIN_WINDOW_SECONDS,
  verificarLimiteLoginAdmin,
} from "../src/lib/adminLoginPolicy.ts";

test("aplica oito tentativas por IP em quinze minutos", async () => {
  const req = new Request("https://sitefacil.invalid/admin", {
    headers: { "x-real-ip": "203.0.113.10" },
  });
  let chamada;
  const permitido = await verificarLimiteLoginAdmin(req, async (...args) => {
    chamada = args;
    return true;
  });
  assert.equal(permitido, true);
  assert.equal(chamada[0], req);
  assert.equal(chamada[1], "admin:login");
  assert.equal(chamada[2], 8);
  assert.equal(chamada[3], 900);
});

test("respeita o bloqueio devolvido pelo limitador partilhado", async () => {
  const req = new Request("https://sitefacil.invalid/admin");
  const permitido = await verificarLimiteLoginAdmin(req, async () => false);
  assert.equal(permitido, false);
});

test("propaga falhas do limitador para permitir falha fechada no chamador", async () => {
  const req = new Request("https://sitefacil.invalid/admin");
  await assert.rejects(
    verificarLimiteLoginAdmin(req, async () => { throw new Error("indisponível"); }),
    /indisponível/,
  );
});
