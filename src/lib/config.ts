// Identidade global e projeção da política comercial única para os componentes de UI.\nimport { POLITICA_PRECOS } from "./pricingPolicy";\n\n// Marca e configuração global. Mudar o nome da marca = mudar aqui.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sitefacil-gamma.vercel.app";
export const MARCA = "SiteFácil";
export const PRECO = POLITICA_PRECOS.precoRegularCent / 100;
export const PRECO_FUNDADOR = POLITICA_PRECOS.precoFundadorCent / 100;
export const LIMITE_FUNDADORES = POLITICA_PRECOS.limiteFundadores;
export const DOMINIO_INCLUIDO_ATE = POLITICA_PRECOS.dominioIncluidoCent / 100;
export const RENOVACAO = POLITICA_PRECOS.renovacaoAnualCent / 100;
export const DIAS_TOLERANCIA = 7; // dias que o site continua online depois de o alojamento terminar (dá tempo a pagar por Multibanco)
export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";

// Endereço público de um site: subdomínio se houver domínio, senão /s/slug
export const siteUrl = (slug: string) => (ROOT_DOMAIN ? `https://${slug}.${ROOT_DOMAIN}` : `/s/${slug}`);

// Identificação da empresa (aparece nos Termos, na Privacidade e no rodapé). PREENCHER antes do lançamento.
export const EMPRESA = { nome: "[NOME DA EMPRESA]", nif: "[NIF]", morada: "[MORADA]", email: "[EMAIL DE CONTACTO]" };
export const LEGAL_PENDENTE = Object.values(EMPRESA).some((v) => v.startsWith("["));
export const TERMOS_VERSAO = "2026-12-06";
