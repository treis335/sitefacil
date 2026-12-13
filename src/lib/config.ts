// Marca e preço num só sítio. Mudar o nome da marca = mudar aqui.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sitefacil-gamma.vercel.app";
export const MARCA = "SiteFácil";
export const PRECO = 99; // € por site (inclui o 1.º ano de alojamento)
export const RENOVACAO = 60; // € por ano, a partir do 2.º ano
export const DIAS_TOLERANCIA = 7; // dias que o site continua online depois de o alojamento terminar (dá tempo a pagar por Multibanco)
export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";

// Endereço público de um site: subdomínio se houver domínio, senão /s/slug
export const siteUrl = (slug: string) => (ROOT_DOMAIN ? `https://${slug}.${ROOT_DOMAIN}` : `/s/${slug}`);

// Identificação da empresa (aparece nos Termos, na Privacidade e no rodapé). PREENCHER antes do lançamento.
export const EMPRESA = { nome: "[NOME DA EMPRESA]", nif: "[NIF]", morada: "[MORADA]", email: "[EMAIL DE CONTACTO]" };
export const LEGAL_PENDENTE = Object.values(EMPRESA).some((v) => v.startsWith("["));
export const TERMOS_VERSAO = "2026-12-06";
