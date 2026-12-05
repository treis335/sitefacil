// Marca e preço num só sítio. Mudar o nome da marca = mudar aqui.
export const MARCA = "SiteFácil";
export const PRECO = 99; // € por site
export const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "";

// Endereço público de um site: subdomínio se houver domínio, senão /s/slug
export const siteUrl = (slug: string) => (ROOT_DOMAIN ? `https://${slug}.${ROOT_DOMAIN}` : `/s/${slug}`);

// Ativar quando houver fotos em public/fotos/<tipo>/ (ver public/fotos/README.md)
export const COM_FOTOS = false;
