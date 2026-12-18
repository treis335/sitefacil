import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const admin = readFileSync(new URL("../src/app/admin/propostas/page.tsx", import.meta.url), "utf8");
const form = readFileSync(new URL("../src/components/CriarPropostaForm.tsx", import.meta.url), "utf8");
const api = readFileSync(new URL("../src/app/api/propostas/route.ts", import.meta.url), "utf8");
const partner = readFileSync(new URL("../src/app/parceiro/page.tsx", import.meta.url), "utf8");

test("admin pode criar propostas diretamente no painel de propostas", () => {
  assert.match(admin, /CriarPropostaForm/);
  assert.match(admin, /NEGOCIOS/);
  assert.match(admin, /exigirAdmin/);
});

test("admin pode atribuir uma proposta a um parceiro ativo", () => {
  assert.match(admin, /from\("perfis"\).*eq\("papel", "parceiro"\)/s);
  assert.match(form, /parceiroRef/);
  assert.match(api, /parceiroPorCodigo/);
  assert.match(api, /adminAtual/);
  assert.match(api, /adminAutorizado/);
});

test("parceiro e admin reutilizam o mesmo formulário de criação", () => {
  assert.match(partner, /CriarPropostaForm/);
  assert.match(partner, /parceiro_ref/);
  assert.match(partner, /atribuídas/);
  assert.match(form, /Gerar link da proposta/);
});

test("o link criado pode ser copiado ou partilhado por WhatsApp", () => {
  assert.match(form, /navigator\.clipboard\.writeText/);
  assert.match(form, /https:\/\/wa\.me/);
  assert.match(form, /válido durante 7 dias/);
});

test("a lista de serviços usa os mesmos limites do site e evita truncagem silenciosa", () => {
  assert.match(form, /const separarServicos =/);
  assert.match(form, /servicosUnicos\.length <= 12/);
  assert.match(form, /servicosLongos === 0/);
  assert.match(form, /item\.length > 60/);
  assert.match(form, /disabled=\{aCriar \|\| !servicosValidos\}/);
  assert.match(form, /aria-invalid=\{!servicosValidos\}/);
  assert.match(form, /aria-describedby="prop-servicos-ajuda"/);
  assert.match(form, /servicos: servicosUnicos/);
  assert.match(form, /join\("\\n"\)/);
});

test("o campo de telefone usa teclado e preenchimento automáticos adequados", () => {
  assert.match(form, /type="tel" inputMode="tel" autoComplete="tel"/);
});
