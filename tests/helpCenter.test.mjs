import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/app/ajuda/page.tsx", import.meta.url), "utf8");
const component = readFileSync(new URL("../src/components/AjudaPesquisa.tsx", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const faq = readFileSync(new URL("../src/lib/ajuda.ts", import.meta.url), "utf8");
const footer = readFileSync(new URL("../src/components/Rodape.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");

test("centro de ajuda apresenta pesquisa, filtros e respostas acionáveis", () => {
  for (const value of ["type=\"search\"", "aria-live=\"polite\"", "aria-pressed", "Não encontrámos uma resposta"]) {
    assert.ok(component.includes(value), "Falta funcionalidade de pesquisa: " + value);
  }
  for (const value of ["Criar o meu site", "Preços e pagamentos", "Gerir o meu site", "Domínios", "Conta e privacidade", "API e integrações", "Ajuda e apoio"]) {
    assert.ok(faq.includes(value), "Falta categoria FAQ: " + value);
  }
  assert.ok(page.includes("<AjudaPesquisa />"));
});

test("respostas de ajuda ligam às áreas internas e nunca à documentação externa", () => {
  for (const value of ["/modelos", "/conta/compras", "/conta/sites", "/conta/dominios", "/conta/dados", "/api", "/conta/pedidos"]) {
    assert.ok(faq.includes(value), "Falta ligação interna: " + value);
  }
  assert.ok(!page.includes("github.com/"));
  assert.ok(footer.includes('href="/ajuda"'));
  assert.ok(sitemap.includes('${SITE_URL}/ajuda'));
});

test("a ajuda não publica preços comerciais desatualizados ou não aprovados", () => {
  assert.ok(faq.includes("preço inicial, a renovação anual e eventuais suplementos de domínio"));
  assert.ok(!faq.includes("99 € e inclui o primeiro ano"));
  assert.ok(!faq.includes("60 € por ano"));
});

test("centro de ajuda inclui metadados e FAQ estruturada", () => {
  for (const value of ["title: \"Centro de ajuda", "canonical: \"/ajuda\"", '"@type": "FAQPage"', '"@type": "Question"', "application/ld+json"]) {
    assert.ok(page.includes(value), "Falta metadado/schema: " + value);
  }
});

test("centro de ajuda inclui guias de tarefas, pesquisa integrada e resolução de problemas", () => {
  for (const value of [
    "AJUDA_GUIAS",
    "Guias passo a passo",
    "resultados.guias",
    "resultados.respostas",
    "Antes de pedir apoio",
  ]) assert.ok(component.includes(value), "Falta experiência de autoajuda: " + value);
  for (const value of [
    "Criar, rever e publicar o primeiro site",
    "Editar textos, cores e fotografias",
    "Pesquisar um domínio e perceber o estado atual",
    "Consultar uma compra ou resolver um pagamento pendente",
    "Renovar o site e manter o serviço ativo",
    "Ligar a API a um CRM, bot ou automação",
    "a compra, a confirmação do titular e a ligação DNS/SSL ainda não estão ativas",
  ]) assert.ok(faq.toLocaleLowerCase("pt-PT").includes(value.toLocaleLowerCase("pt-PT")), "Falta conteúdo de guia: " + value);
});


test("blocos expansíveis do centro de ajuda mostram seta e estado aberto", () => {
  assert.equal((component.match(/className="ajuda-expansivel-summary"/g) ?? []).length, 2);
  assert.equal((component.match(/className="ajuda-expansivel-seta"/g) ?? []).length, 2);
  assert.equal((component.match(/aria-hidden="true"><svg viewBox="0 0 24 24"/g) ?? []).length, 2);
  assert.match(css, /details\[open\] > \.ajuda-expansivel-summary \.ajuda-expansivel-seta svg\s*\{\s*transform: rotate\(180deg\)/);
  assert.match(css, /\.ajuda-expansivel-summary:focus-visible/);
});


test("filtros de categoria do centro de ajuda são acessíveis e percorríveis em mobile", () => {
  assert.ok(component.includes('className="ajuda-categorias" role="group" aria-label="Filtrar por categoria"'));
  assert.ok(component.includes('className="ajuda-categoria"'));
  assert.ok(component.includes('aria-pressed={ativo}'));
  assert.match(css, /\.ajuda-categorias\s*\{[^}]*display:flex/s);
  assert.match(css, /@media\(max-width:719px\)\s*\{\s*\.ajuda-categorias\s*\{[^}]*flex-wrap:nowrap/s);
  assert.match(css, /\.ajuda-categoria\[aria-pressed="true"\]/);
  assert.match(css, /\.ajuda-categoria:focus-visible/);
});


test("pesquisa do centro de ajuda evita zoom automático em iOS e tem controlos táteis acessíveis", () => {
  assert.ok(component.includes('className="ajuda-pesquisa-campo"'));
  assert.ok(component.includes('className="ajuda-limpar-pesquisa"'));
  assert.ok(component.includes('aria-label="Limpar pesquisa"'));
  assert.match(css, /\.ajuda-pesquisa-campo input\s*\{[^}]*font-size:16px/s);
  assert.match(css, /\.ajuda-pesquisa-campo:focus-within/);
  assert.match(css, /\.ajuda-limpar-pesquisa\s*\{[^}]*width:40px/);
  assert.match(css, /\.ajuda-limpar-pesquisa:focus-visible/);
});


test("a página inicial não publica preços comerciais não aprovados", () => {
  const home = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.ok(home.includes("preço inicial, a renovação anual e eventuais suplementos de domínio"));
  assert.ok(!home.includes("PRECO"));
  assert.ok(!home.includes("RENOVACAO"));
  assert.ok(!home.includes("99 €"));
  assert.ok(!home.includes("60 €"));
});


test("páginas e mensagens ao cliente não expõem preços de configuração por aprovar", () => {
  const paths = [
    "../src/components/Comprar.tsx",
    "../src/app/sites-para/[slug]/page.tsx",
    "../src/app/modelo/[tipo]/page.tsx",
    "../src/app/conta/sites/[id]/page.tsx",
    "../src/components/SiteCard.tsx",
    "../src/lib/emailTemplates.ts",
  ];
  for (const path of paths) {
    const source = readFileSync(new URL(path, import.meta.url), "utf8");
    assert.ok(!source.includes("PRECO"), path + " ainda usa PRECO");
    assert.ok(!source.includes("RENOVACAO"), path + " ainda usa RENOVACAO");
    assert.ok(!source.includes("99 €"), path + " publica 99 €");
    assert.ok(!source.includes("60 €"), path + " publica 60 €");
  }
});
