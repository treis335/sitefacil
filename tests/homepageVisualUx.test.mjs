import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const home = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

test("a página inicial usa navegação clara e mantém o fluxo de criação", () => {
  assert.ok(home.includes("<Topo />"));
  assert.ok(!home.includes("<Topo escuro />"));
  assert.ok(home.includes('href="/modelos" className="btn btn-grande">Criar o meu site</Link>'));
  assert.ok(home.includes("<HeroDemo />"));
  assert.ok(home.includes("f-escolha"));
});

test("a direção visual clara tem adaptação mobile e respeita movimento reduzido", () => {
  assert.ok(css.includes("/* Home v4 — direção editorial clara"));
  assert.ok(css.includes("background: #f7f8f6;"));
  assert.ok(css.includes("@media (max-width: 719px)"));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
  assert.ok(css.includes(".f-glow { animation: none; }"));
});

test("a homepage alterna superfícies claras com uma secção de benefícios escura e legível", () => {
  assert.ok(home.includes('className="f-sec f-alt f-beneficios"'));
  assert.ok(css.includes("/* Home v5 — contraste equilibrado"));
  assert.ok(css.includes(".f-beneficios .f-h2 { color: #fff; }"));
  assert.ok(css.includes(".f-beneficios .f-sub { color: #bdcbd6; }"));
  assert.ok(css.includes("background: rgba(255,255,255,.065);"));
  assert.ok(css.includes("@media (max-width: 719px)"));
});

test("a homepage impede que o título rotativo e os cartões provoquem overflow em mobile", () => {
  assert.match(css, /@media \(max-width: 719px\)[\s\S]*?\.f-rot\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);/);
  assert.match(css, /\.f-rot\s*>\s*span:not\(\.so-sr\)\s*\{[^}]*min-width:\s*0;[^}]*white-space:\s*normal;[^}]*overflow-wrap:\s*anywhere;/);
  assert.match(css, /\.f-hero-in\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);/);
  assert.match(css, /\.f-tipos\s*\{\s*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/);
  assert.match(css, /\.f-preco\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\);/);
});

test("a pesquisa de modelos tem foco discreto sem moldura amarela", () => {
  assert.ok(css.includes(".modelos-pesquisa:focus-within { outline:0;"));
  assert.ok(css.includes("border-color:rgba(255,255,255,.62);"));
  assert.ok(css.includes("box-shadow:0 0 0 2px rgba(255,255,255,.14);"));
  assert.ok(!css.includes(".modelos-pesquisa:focus-within { outline:3px solid var(--sinal)"));
});

test("a ajuda autónoma está acessível na navegação principal e junto à FAQ", () => {
  const topo = readFileSync(new URL("../src/components/Topo.tsx", import.meta.url), "utf8");
  assert.ok(topo.includes('<Link href="/ajuda">Ajuda</Link>'));
  assert.ok(home.includes('href="/ajuda"'));
  assert.ok(home.includes("Centro de Ajuda"));
});
