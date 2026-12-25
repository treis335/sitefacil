import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { aplicarMovimento } from "../src/lib/imagens.ts";

const editor = readFileSync(new URL("../src/components/EditorSite.tsx", import.meta.url), "utf8");

test("editor mostra a contagem de serviços em tempo real", () => {
  assert.ok(editor.includes("const resumo = resumoServicos(servTxt);"));
  assert.ok(editor.includes("vistos.add(limpa.slice(0, 60).toLowerCase());"));
  assert.ok(editor.includes('{numeroServicos} de 12 serviços'));
});

test("editor explica o limite aplicado pelo servidor", () => {
  assert.ok(editor.includes("reduza a lista para poder guardar."));
  assert.ok(editor.includes("até 60 caracteres por serviço."));
  assert.ok(editor.includes("linhas repetidas não contam."));
  assert.ok(editor.includes("excedem 60 caracteres; encurte-as para guardar."));
  assert.ok(editor.includes('id="ed-servicos-ajuda" className="ed-contagem" aria-live="polite"'));
});

test("editor limita os ficheiros aos formatos aceites e evita uploads concorrentes", () => {
  assert.ok(editor.includes('const TIPOS_IMAGEM = "image/jpeg,image/png,image/webp";'));
  assert.equal((editor.match(/accept=\{TIPOS_IMAGEM\}/g) ?? []).length, 4);
  assert.ok(editor.includes("if (aGuardar || uploadLock.current || saveLock.current) return;"));
  assert.ok(editor.includes("const uploadLock = useRef(false);"));
  assert.ok(editor.includes("uploadLock.current = true;"));
  assert.ok(editor.includes("uploadLock.current = false;"));
  assert.ok(editor.includes("busy={aGuardar || aEnviar}"));
});

test("editor identifica as áreas alteradas e comunica operações em curso", () => {
  assert.ok(editor.includes('textosAlterados && "textos e cores"'));
  assert.ok(editor.includes('dadosAlterados && "dados do negócio"'));
  assert.ok(editor.includes('imagensAlteradas && "fotografias"'));
  assert.ok(editor.includes("Tem alterações por guardar:"));
  assert.ok(editor.includes("A guardar as alterações..."));
  assert.ok(editor.includes("A enviar fotografia..."));
});

test("pré-compra e editor bloqueiam uploads concorrentes e controlos de fotografia durante operações", () => {
  const compra = readFileSync(new URL("../src/components/Comprar.tsx", import.meta.url), "utf8");
  const fotoSlot = readFileSync(new URL("../src/components/FotoSlot.tsx", import.meta.url), "utf8");
  assert.ok(compra.includes("const uploadLock = useRef(false);"));
  assert.ok(compra.includes("if (aCriar || uploadLock.current) return;"));
  assert.ok(compra.includes("uploadLock.current = true;"));
  assert.ok(compra.includes("finally { setOcupado(null); uploadLock.current = false; }"));
  assert.ok(compra.includes("busy={aCriar || !!ocupado}"));
  assert.ok(compra.includes("if (aCriar || uploadLock.current) return;"));
  assert.ok(compra.includes("disabled={aCriar || !!ocupado || prep"));
  assert.ok(fotoSlot.includes("const bloqueado = !!ocupado || !!c.busy;"));
  assert.ok(fotoSlot.includes("disabled={bloqueado}"));
  assert.ok(fotoSlot.includes("aria-disabled={bloqueado}"));
  assert.ok(fotoSlot.includes('const TIPOS_IMAGEM = "image/jpeg,image/png,image/webp";'));
  assert.ok(fotoSlot.includes("accept={TIPOS_IMAGEM}"));
});


test("editor serializa gravações e impede conflito entre envio e gravação", () => {
  assert.ok(editor.includes("const saveLock = useRef(false);"));
  assert.ok(editor.includes("if (aGuardar || uploadLock.current || saveLock.current) return;"));
  assert.ok(editor.includes("if (aEnviar || uploadLock.current || saveLock.current) return;"));
  assert.ok(editor.includes("saveLock.current = true;"));
  assert.ok(editor.includes("finally { setAGuardar(false); saveLock.current = false; }"));
  assert.ok(editor.includes("aEnviar || uploadLock.current || saveLock.current"));
});


test("editor oferece atalhos que abrem e levam diretamente a cada área de personalização", () => {
  assert.ok(editor.includes('aria-label="Secções de personalização"'));
  assert.ok(editor.includes('onClick={() => irPara("ed-dados")}'));
  assert.ok(editor.includes('onClick={() => irPara("ed-cores")}'));
  assert.ok(editor.includes('onClick={() => irPara("ed-fotos")}'));
  assert.ok(editor.includes('id="ed-previa"'));
  assert.ok(editor.includes("painel.open = true;"));
  assert.ok(editor.includes('scrollIntoView({ behavior: "smooth", block: "start" })'));
});


test("atalhos do editor mantêm navegação horizontal acessível em mobile", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.ok(css.includes(".ed-navegacao {"));
  assert.ok(css.includes("flex-wrap: nowrap;"));
  assert.ok(css.includes("overflow-x: auto;"));
  assert.ok(css.includes("overscroll-behavior-x: contain;"));
  assert.ok(css.includes("scrollbar-width: none;"));
  assert.ok(css.includes("scroll-margin-top: 84px;"));
  assert.ok(css.includes("@media (prefers-reduced-motion: reduce)"));
});


test("galeria permite reordenar fotos sem perder imagens de exemplo", () => {
  const atual = { galeria: ["ex:0", "https://cdn.example/1.webp", "ex:1"] };
  assert.deepEqual(aplicarMovimento(atual, 1, -1, 2).galeria, ["https://cdn.example/1.webp", "ex:0", "ex:1"]);
  assert.deepEqual(aplicarMovimento(atual, 1, 1, 2).galeria, ["ex:0", "ex:1", "https://cdn.example/1.webp"]);
  assert.equal(aplicarMovimento(atual, 0, -1, 2), atual);
  assert.equal(aplicarMovimento(atual, 2, 1, 2), atual);
});

test("editor expõe controlos acessíveis para ordenar a galeria", () => {
  assert.ok(editor.includes("aplicarMovimento(a, it.i, -1, nEx)"));
  assert.ok(editor.includes("aplicarMovimento(a, it.i, 1, nEx)"));
  assert.ok(editor.includes("Mover foto"));
  assert.ok(editor.includes('className="foto-ordem"'));
});


test("cada fotografia da galeria pode ser substituída diretamente no painel", () => {
  assert.ok(editor.includes("function escolherSlot("));
  assert.ok(editor.includes('className="btn btn-sec btn-sm btn-ficheiro foto-trocar"'));
  assert.ok(editor.includes('aria-label={`Escolher substituição para a foto ${k + 1}`}'));
  assert.ok(editor.includes("onChange={(e) => escolherSlot(e, `g:${it.i}`)}"));
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.ok(css.includes(".foto-trocar { width:100%;"));
});


test("edição direta permite cancelar com Escape e confirma com Enter", () => {
  const txt = readFileSync(new URL("../src/components/Txt.tsx", import.meta.url), "utf8");
  assert.ok(txt.includes('if (e.key === "Escape")'));
  assert.ok(txt.includes("el.textContent = atual;"));
  assert.ok(txt.includes("el.blur();"));
  assert.ok(txt.includes('if (e.key === "Enter")'));
  assert.ok(txt.includes('aria-keyshortcuts="Enter Escape"'));
});

test("texto editável identifica o conteúdo para tecnologias de apoio", () => {
  const txt = readFileSync(new URL("../src/components/Txt.tsx", import.meta.url), "utf8");
  assert.ok(txt.includes('role="textbox"'));
  assert.ok(txt.includes('aria-label={`Editar: ${def.slice(0, 80)}`}'));
  assert.ok(txt.includes('aria-multiline="false"'));
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  assert.ok(css.includes(".ed:focus {"));
  assert.ok(css.includes(".ed[contenteditable=\"false\"]"));
});
