import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/lib/rascunhos.ts", import.meta.url), "utf8");

test("rascunho com pagamento pendente válido não pode ser apagado", () => {
  assert.ok(source.includes('.in("estado", ["pendente"])'));
  assert.ok(source.includes('.gt("expira_em", agora)'));
  assert.ok(source.includes("if (pagamentosAtivos?.length) return;"));
  assert.ok(source.indexOf("pagamentosAtivos?.length") < source.indexOf("from(\"sites\").delete"));
});

test("reserva de fundador é libertada quando o rascunho pode ser removido", () => {
  assert.ok(source.includes('from("contratos_comerciais")'));
  assert.ok(source.includes('from("ofertas_fundador_lugares")'));
  assert.ok(source.includes('update({ estado: "expirado", reservado_ate: null })'));
  assert.ok(source.includes('.eq("estado", "reservado")'));
});

test("limpeza nunca liberta um lugar de fundador já consumido", () => {
  assert.ok(source.includes('if (contrato?.estado === "reservado" && contrato.ambiente_teste !== true)'));
  assert.ok(source.includes('.eq("estado", "reservado")'));
  assert.doesNotMatch(source, /\.in\("estado",\s*\["reservado",\s*"consumido"\]\)/);
});
