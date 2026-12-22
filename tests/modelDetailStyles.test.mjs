import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/app/modelo/[tipo]/page.tsx", "utf8");
const negocios = readFileSync("src/lib/negocios.ts", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("todos os estilos estão visíveis numa faixa horizontal inferior", () => {
  assert.match(page, /ESTILOS\.map/);
  assert.match(page, /Todos os estilos disponíveis/);
  assert.doesNotMatch(page, /estilos-extra|Explorar mais|estilosPrincipais/);
  assert.match(css, /\.barra-compra \.estilos-sel/);
  assert.match(css, /overflow-x:auto/);
});

test("todos os estilos antigos continuam no catálogo e com IDs preservados", () => {
  for (const id of ["moderno", "elegante", "ousado", "vidro", "minimal", "pop", "editorial", "natureza", "industrial", "luxo"]) {
    assert.ok(negocios.includes(`id: "${id}"`), `Estilo ${id} removido do catálogo`);
  }
});

test("a faixa de estilos tem foco visível e adaptação mobile", () => {
  assert.match(css, /\.estilos-sel a:focus-visible/);
  assert.match(css, /\.barra-compra \.estilos-sel/);
  assert.match(css, /@media\(max-width:600px\)/);
});

test("a abertura sem query usa uma proposta curada e mantém seleção explícita por URL", () => {
  assert.match(page, /const estiloInicial = recomendados\[0\]/);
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


test("a faixa permite escolher diretamente qualquer estilo do catálogo", () => {
  assert.match(page, /ESTILOS\.map/);
  assert.match(page, /href=\{\`\/modelo\/\$\{t\.id\}\?estilo=\$\{e\.id\}\`\}/);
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

test("a demonstração tem landmark principal e metadados próprios por atividade", () => {
  assert.ok(page.includes('<main className="modelo-pagina">'));
  assert.ok(page.includes("export async function generateMetadata"));
  assert.ok(page.includes("Modelo de site para ${negocio.nome} | ${MARCA}"));
  assert.ok(page.includes("alternates: { canonical: `/modelo/${negocio.id}` }"));
});
