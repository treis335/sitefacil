import test from "node:test";
import assert from "node:assert/strict";
import { AJUDA_FAQ, AJUDA_GUIAS } from "../src/lib/ajuda.ts";
import { normalizarTextoAjuda, pontuarAjudaPesquisa } from "../src/lib/ajudaPesquisa.ts";
import { readFileSync } from "node:fs";

const componente = readFileSync(new URL("../src/components/AjudaPesquisa.tsx", import.meta.url), "utf8");

function guiasEncontrados(consulta) {
  return AJUDA_GUIAS
    .map((guia) => ({
      titulo: guia.titulo,
      pontos:
        pontuarAjudaPesquisa(consulta, guia.titulo) * 4 +
        pontuarAjudaPesquisa(consulta, guia.palavrasChave.join(" ")) * 3 +
        pontuarAjudaPesquisa(
          consulta,
          [guia.resumo, guia.categoria, ...guia.passos.map((p) => p.titulo + " " + p.descricao), ...(guia.verificacoes ?? [])].join(" "),
        ),
    }))
    .filter((resultado) => resultado.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos);
}

test("a pesquisa ignora acentos, maiúsculas e pontuação", () => {
  assert.equal(normalizarTextoAjuda("NÃO CONSIGO ENTRAR!"), "nao consigo entrar");
  assert.ok(pontuarAjudaPesquisa("dominio proprio", "Pesquisar um domínio e perceber o estado atual") > 0);
});

test("pesquisas informais encontram os guias mais adequados", () => {
  assert.match(guiasEncontrados("não consigo entrar")[0]?.titulo ?? "", /Entrar na conta/);
  assert.match(guiasEncontrados("foto não carrega")[0]?.titulo ?? "", /fotografias/);
  assert.match(guiasEncontrados("quero pagar")[0]?.titulo ?? "", /pagamento pendente/);
  assert.match(guiasEncontrados("abrir ticket de suporte")[0]?.titulo ?? "", /pedido de apoio/);
  assert.match(guiasEncontrados("dominio .pt")[0]?.titulo ?? "", /domínio/);
});

test("a pesquisa encontra orientação específica sobre faturas e formatos de imagem", () => {
  const faq = AJUDA_FAQ.map((item) => ({
    pergunta: item.pergunta,
    pontos: pontuarAjudaPesquisa("faturas", item.pergunta + " " + item.resposta),
  })).filter((item) => item.pontos > 0);
  assert.ok(faq.some((item) => item.pergunta.includes("faturas")));
  assert.ok(AJUDA_GUIAS.some((guia) => guia.titulo.includes("fotografias") && guia.palavrasChave.includes("webp")));
});

test("consultas vazias não escondem conteúdo e termos genéricos não devolvem resultados falsos", () => {
  assert.equal(pontuarAjudaPesquisa("", "qualquer conteúdo"), 1);
  assert.equal(pontuarAjudaPesquisa("criptomoeda mineração", "Como editar fotografias no site"), 0);
  assert.equal(pontuarAjudaPesquisa("como que"), 0);
});

test("a interface ordena por relevância e dá prioridade ao título e às palavras-chave", () => {
  assert.ok(componente.includes("pontuarAjudaPesquisa"));
  assert.ok(componente.includes(".sort((a, b) => b.pontos - a.pontos)"));
  assert.ok(componente.includes("sem acentos e com termos equivalentes"));
  assert.ok(componente.includes("pontos:"));
});

test("os novos guias descrevem limites reais do produto", () => {
  const titulos = AJUDA_GUIAS.map((guia) => guia.titulo);
  for (const titulo of [
    "Entrar na conta ou recuperar o acesso",
    "Enviar fotografias e resolver falhas de carregamento",
    "Enviar um pedido de apoio e acompanhar a resposta",
    "Consultar compras e perceber a faturação",
  ]) assert.ok(titulos.includes(titulo), "Falta guia: " + titulo);
  const imagens = AJUDA_GUIAS.find((guia) => guia.titulo === "Enviar fotografias e resolver falhas de carregamento");
  assert.ok(imagens?.passos.some((passo) => passo.descricao.includes("1,5 MB")));
  assert.ok(imagens?.verificacoes?.some((item) => item.includes("JPG, PNG ou WebP")));
  const pedidos = AJUDA_GUIAS.find((guia) => guia.titulo === "Enviar um pedido de apoio e acompanhar a resposta");
  assert.ok(pedidos?.passos.some((passo) => passo.descricao.includes("1000 caracteres")));
});

test("o conteúdo de apoio não contém entradas vazias nem valores da política comercial futura", () => {
  const source = readFileSync(new URL("../src/lib/ajuda.ts", import.meta.url), "utf8");
  assert.ok(!source.includes("},,"));
  const dominio = AJUDA_GUIAS.find((guia) => guia.titulo === "Pesquisar um domínio e perceber o estado atual");
  assert.ok(dominio?.verificacoes?.some((item) => item.includes("não é cobrado qualquer valor de domínio")));
  assert.ok([...(dominio?.passos.map((passo) => passo.descricao) ?? []), ...(dominio?.verificacoes ?? [])].some((item) => item.includes("não cria uma reserva")));
});


test("os filtros de categoria são expostos como grupo acessível", () => {
  assert.match(componente, /role="group" aria-label="Filtrar por categoria"/);
  assert.match(componente, /aria-pressed=\{ativo\}/);
});
