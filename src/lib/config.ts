// Marca e preço num só sítio. Mudar o nome da marca = mudar aqui.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sitefacil-gamma.vercel.app";
export const MARCA = "SiteFácil";
export const PRECO = 150; // € preço regular do primeiro ano
export const PRECO_FUNDADOR = 99; // € oferta limitada aos primeiros 50 clientes pagos
export const LIMITE_FUNDADORES = 50;
export const DOMINIO_INCLUIDO_ATE = 15; // € por ano; acima deste valor paga-se apenas a diferença
export const RENOVACAO = 89; // € por ano, bloqueados no contrato do cliente
export const DIAS_TOLERANCIA = 7; // dias que o site continua online depois de o alojamento terminar (dá tempo a pagar por Multibanco)
export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";

// Endereço público de um site: subdomínio se houver domínio, senão /s/slug
export const siteUrl = (slug: string) => (ROOT_DOMAIN ? `https://${slug}.${ROOT_DOMAIN}` : `/s/${slug}`);

// Identificação da empresa (aparece nos Termos, na Privacidade e no rodapé). PREENCHER antes do lançamento.
export const EMPRESA = { nome: "[NOME DA EMPRESA]", nif: "[NIF]", morada: "[MORADA]", email: "[EMAIL DE CONTACTO]" };
export const LEGAL_PENDENTE = Object.values(EMPRESA).some((v) => v.startsWith("["));
export const TERMOS_VERSAO = "2026-12-06";
