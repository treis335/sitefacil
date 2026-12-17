// Marca e preço num só sítio. Mudar o nome da marca = mudar aqui.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sitefacil-gamma.vercel.app";
export const MARCA = "SiteFácil";
export const PRECO = 99; // valor atualmente apresentado na configuração; não representa preço comercial aprovado
export const RENOVACAO = 60; // valor atualmente apresentado na configuração; sujeito a aprovação comercial
export const DIAS_TOLERANCIA = 7; // dias que o site continua online depois de o alojamento terminar (dá tempo a pagar por Multibanco)
export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";

// Endereço público de um site: subdomínio se houver domínio, senão /s/slug
export const siteUrl = (slug: string) => (ROOT_DOMAIN ? `https://${slug}.${ROOT_DOMAIN}` : `/s/${slug}`);

// Identificação da empresa (aparece nos Termos, na Privacidade e no rodapé). PREENCHER antes do lançamento.
export const EMPRESA = { nome: "[NOME DA EMPRESA]", nif: "[NIF]", morada: "[MORADA]", email: "[EMAIL DE CONTACTO]" };
export const IDENTIFICACAO_PENDENTE = Object.values(EMPRESA).some((v) => v.startsWith("["));

// Este bloqueio só deve ser alterado após revisão jurídica efetiva e aprovação formal dos documentos.
// Não basta preencher os dados da empresa para publicar os documentos como finais.
export const LEGAL_REVISAO_APROVADA = false;
export const LEGAL_PENDENTE = IDENTIFICACAO_PENDENTE || !LEGAL_REVISAO_APROVADA;
export const TERMOS_VERSAO = "2026-12-17";
