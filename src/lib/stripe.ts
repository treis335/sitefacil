import Stripe from "stripe";

// Cliente do Stripe (só servidor). A versão da API fica fixada para o comportamento não mudar sozinho.
export const API_VERSION = "2026-11-18.endive" as const;

export const stripeAtivo = () => !!process.env.STRIPE_SECRET_KEY;
export const modoTeste = () => (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_test_");
// Só para staging: mantém o pagamento de teste antigo (nada é cobrado) quando o Stripe não está configurado.
export const pagamentoSimulado = () => process.env.PAGAMENTO_SIMULADO === "1";

let cliente: Stripe | null = null;
export function stripe(): Stripe {
  const k = process.env.STRIPE_SECRET_KEY;
  if (!k) throw new Error("Falta a variável STRIPE_SECRET_KEY.");
  // STRIPE_API_BASE só existe para testes locais com um servidor simulado; em produção não se define.
  const base = process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
  cliente ??= new Stripe(k, {
    apiVersion: API_VERSION,
    maxNetworkRetries: 2,
    timeout: 15000,
    appInfo: { name: "SiteFacil" },
    ...(base ? { host: base.hostname, port: base.port, protocol: base.protocol.replace(":", "") as "http" | "https" } : {}),
  });
  return cliente;
}

// Mapeia o método devolvido pelo Stripe para os nomes da nossa tabela.
export function metodoDe(tipo: string | null | undefined): "cartao" | "mbway" | "multibanco" | "paypal" {
  if (tipo === "mb_way") return "mbway";
  if (tipo === "multibanco") return "multibanco";
  if (tipo === "paypal") return "paypal";
  return "cartao";
}

// Ligação ao pagamento no Dashboard do Stripe (modo de teste ou real, conforme a chave).
export const urlDashboard = (referencia: string) => `https://dashboard.stripe.com/${modoTeste() ? "test/" : ""}payments/${referencia}`;
