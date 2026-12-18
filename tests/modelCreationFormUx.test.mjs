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

test("o rascunho só é gravado depois de terminar a restauração inicial", () => {
  const carregar = source.indexOf("const [rascunhoPronto, setRascunhoPronto] = useState(false);");
  const guardar = source.indexOf("if (!rascunhoPronto) return;");
  const escrever = source.indexOf("sessionStorage.setItem(chave, JSON.stringify({ f, passo, textos, endereco, enderecoEditado }))");
  assert.ok(carregar >= 0);
  assert.ok(guardar > carregar);
  assert.ok(escrever > guardar);
  assert.match(source, /finally \{ setRascunhoPronto\(true\); \}/);
});

test("o rascunho preserva o endereço personalizado e se mantém compatível com rascunhos antigos", () => {
  assert.match(source, /if \(typeof d\.endereco === "string"\)/);
  assert.match(source, /setEndereco\(d\.endereco\)/);
  assert.match(source, /setEnderecoEditado\(d\.enderecoEditado === true\)/);
  assert.match(source, /else if \(dadosRestaurados\.nome\) \{\s*setEndereco\(slugify\(dadosRestaurados\.nome\)\)/);
});
