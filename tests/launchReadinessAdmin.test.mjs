import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const page = ler("src/app/admin/lancamento/page.tsx");
const layout = ler("src/app/admin/layout.tsx");
const checkout = ler("src/app/api/stripe/checkout/route.ts");
const stripeLib = ler("src/lib/stripe.ts");
const domains = ler("src/app/conta/dominios/page.tsx");
const config = ler("src/lib/config.ts");

test("o painel de prontidão é interno, de leitura e não tem ações financeiras", () => {
  assert.ok(page.includes("await exigirAdmin()"));
  assert.ok(page.includes("Só leitura"));
  assert.doesNotMatch(page, /fetch\(|stripe\(\)\.checkout|create_payment|registrar_dominio|GenUI/);
  assert.ok(layout.includes('["/admin/lancamento", "Lançamento", "escudo"]'));
});

test("o painel separa dependências pagas de tarefas sem custos", () => {
  assert.ok(page.includes("Dependências com custos — em espera"));
  assert.ok(page.includes("Trabalho sem custos adicionais"));
  assert.ok(page.includes("não altera subscrições"));
  assert.ok(page.includes("Pro/Enterprise fica em espera por custos"));
  assert.ok(page.includes("uso pessoal/não comercial"));
});

test("a prontidão Stripe nunca apresenta Live como autorizado", () => {
  assert.ok(stripeLib.includes('startsWith("sk_test_")'));
  assert.ok(page.includes("stripeTeste"));
  assert.ok(checkout.includes("!stripeAtivo() || !modoTeste()"));
  assert.ok(page.includes("Stripe Live não está autorizado"));
});

test("o estado legal e o domínio derivam das configurações e dos fluxos atuais", () => {
  assert.ok(page.includes("LEGAL_PENDENTE"));
  assert.ok(config.includes("export const LEGAL_PENDENTE"));
  assert.ok(page.includes("ROOT_DOMAIN"));
  assert.ok(domains.includes("A pesquisa é apenas informativa."));
});

test("o painel não confunde CI verde com validação funcional completa", () => {
  assert.ok(page.includes("Não substituem um teste integrado de pagamento"));
  assert.ok(page.includes("DNS/SSL"));
  assert.ok(page.includes("Testemunhos reais"));
  assert.ok(page.includes("Resolução alternativa de litígios"));
});

test("o plano de lançamento reflete as últimas validações e não reabre custos em espera", () => {
  const plano = ler("docs/PLANO-LANCAMENTO-15-DIAS.md");
  assert.ok(plano.includes("CI #616"));
  assert.ok(plano.includes("PR #136"));
  assert.ok(plano.includes("PR #138"));
  assert.ok(plano.includes("PR #139"));
  assert.ok(plano.includes("Custos em espera"));
  assert.ok(plano.includes("Não executar DDL remoto sem aprovação específica"));
  assert.ok(!plano.includes("CI da main #543 concluída com sucesso"));
});

test("o painel avisa que Hobby não permite uso comercial e mantém o upgrade em espera", () => {
  assert.ok(page.includes("uso pessoal/não comercial"));
  assert.ok(page.includes("benefício financeiro"));
  assert.ok(page.includes("trabalho pago de desenvolvimento"));
  assert.ok(page.includes("Pro/Enterprise fica em espera por custos"));
});

test("o plano não reduz o bloqueio Hobby a uma regra do primeiro pagamento", () => {
  const plano = ler("docs/PLANO-LANCAMENTO-15-DIAS.md");
  assert.ok(plano.includes("não é apenas “antes do primeiro pagamento”"));
  assert.ok(plano.includes("https://vercel.com/legal/terms"));
  assert.ok(plano.includes("https://vercel.com/docs/limits/fair-use-guidelines"));
  assert.ok(plano.includes("não usar a deployment Hobby para uma demonstração comercial"));
});
