import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelo/[tipo]/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("a demonstração destaca os três estilos recomendados para a atividade", () => {
  assert.match(page, /MODELOS_RECOMENDADOS\[t\.id\]/);
  assert.match(page, /estilosPrincipais\.map/);
  assert.match(page, /aria-label="Estilos recomendados"/);
});

test("os restantes estilos continuam acessíveis sem ocupar o seletor principal", () => {
  assert.match(page, /<details className="estilos-extra">/);
  assert.match(page, /Explorar mais \{estilosAdicionais\.length\} estilos/);
  assert.match(page, /estilosAdicionais\.map/);
  assert.match(page, /aria-label="Estilos adicionais"/);
});

test("todos os estilos antigos continuam no catálogo e com IDs preservados", () => {
  for (const id of ["moderno", "elegante", "ousado", "vidro", "minimal", "pop", "editorial", "natureza", "industrial", "luxo"]) {
    assert.ok(negocios.includes(`id: "${id}"`), `Estilo ${id} removido do catálogo`);
  }
});

test("o seletor adicional tem estados de foco, abertura e adaptação mobile", () => {
  assert.match(css, /\.estilos-extra\[open\] summary/);
  assert.match(css, /\.estilos-extra-lista/);
  assert.match(css, /@media \(max-width: 560px\)[\s\S]*?\.estilos-extra-lista/);
});

test("a abertura sem query respeita o modelo de destaque ou a primeira recomendação", () => {
  assert.match(page, /MODELOS_DESTAQUE\[t\.id as keyof typeof MODELOS_DESTAQUE\]/);
  assert.match(page, /const estiloInicial = modeloDestaque\?\.estilo \?\? recomendados\[0\]/);
  assert.match(page, /query\.estilo \? getEstilo\(query\.estilo\) : getEstilo\(estiloInicial\)/);
});

test("os estilos dos modelos de destaque também pertencem à curadoria recomendada", () => {
  const section = negocios.slice(negocios.indexOf("MODELOS_RECOMENDADOS"), negocios.indexOf("ESTILOS_RECOMENDADOS"));
  const destaque = negocios.slice(negocios.indexOf("MODELOS_DESTAQUE"));
  const recomendados = new Map([...section.matchAll(/([\w-]+): \[([^\]]+)\]/g)].map((match) => [
    match[1],
    [...match[2].matchAll(/"([^"]+)"/g)].map((item) => item[1]),
  ]));
  const modelos = [...destaque.matchAll(/([\w-]+): \{\s*estilo: "([^"]+)"/g)];
  for (const [, tipo, estilo] of modelos) {
    assert.ok(recomendados.get(tipo)?.includes(estilo), `O destaque de ${tipo} usa ${estilo}, que não está recomendado`);
  }
});


test("a ordem dos estilos apresentados respeita a prioridade definida por atividade", () => {
  assert.match(page, /recomendados\.flatMap\(\(id\) => \{/);
  assert.match(page, /ESTILOS\.find\(\(item\) => item\.id === id\)/);
  assert.doesNotMatch(page, /ESTILOS\.filter\(\(item\) => recomendados\.includes\(item\.id\)\)/);
});


test("o seletor de dispositivo tem estado acessível e iconografia própria", () => {
  const component = readFileSync("src/components/DispositivoToggle.tsx", "utf8");
  assert.match(component, /aria-label="Pré-visualização do modelo"/);
  assert.match(component, /aria-pressed=\{modo === "pc"\}/);
  assert.match(component, /aria-pressed=\{modo === "tel"\}/);
  assert.match(component, /disp-toggle-label/);
  assert.match(component, /disp-palco-topo/);
  assert.match(component, /disp-notch/);
});

test("a vista de telemóvel apresenta uma moldura realista e mantém-se responsiva", () => {
  const visual = css.slice(css.lastIndexOf("/* Apresentação da demonstração: seletor de dispositivo e moldura mobile. */"));
  assert.match(visual, /\.disp-toggle button:focus-visible/);
  assert.match(visual, /\.disp-toggle button svg/);
  assert.match(visual, /\.disp-palco-topo/);
  assert.match(visual, /\.disp-notch/);
  assert.match(visual, /@media \(max-width: 719px\)/);
  assert.match(visual, /prefers-reduced-motion: reduce/);
});
