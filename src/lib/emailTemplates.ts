// Textos dos emails. Simples, em português, sem promessas. HTML com estilos em linha (é o que os programas de email aceitam).
import { MARCA, SITE_URL, EMPRESA, DIAS_TOLERANCIA } from "./config";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const data = (d: string | Date) => new Date(d).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Lisbon" });
const eur = (n: number) => new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(n);

interface Email { assunto: string; html: string; texto: string }

function moldura(titulo: string, paragrafos: string[], botao?: { texto: string; url: string }): { html: string; texto: string } {
  const rodape = [EMPRESA.nome, EMPRESA.morada].filter((x) => x && !x.startsWith("[")).join(" · ");
  const html = `<!doctype html><html lang="pt"><body style="margin:0;background:#f3f5f8;font-family:Arial,Helvetica,sans-serif;color:#17202a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f8"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#0F2A43;padding:18px 24px;color:#ffffff;font-size:20px;font-weight:bold">${esc(MARCA)}</td></tr>
<tr><td style="padding:28px 24px 8px"><h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0F2A43">${esc(titulo)}</h1>
${paragrafos.map((p) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55">${p}</p>`).join("")}</td></tr>
${botao ? `<tr><td style="padding:4px 24px 24px"><a href="${esc(botao.url)}" style="display:inline-block;background:#FFC21A;color:#0F2A43;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 22px;border-radius:10px">${esc(botao.texto)}</a></td></tr>` : ""}
<tr><td style="padding:16px 24px 24px;border-top:1px solid #e6e9ee;font-size:13px;color:#5b6773;line-height:1.5">Recebeu este email porque tem um site na ${esc(MARCA)}. Responda a este email se precisar de ajuda.${rodape ? `<br>${esc(rodape)}` : ""}</td></tr>
</table></td></tr></table></body></html>`;
  const texto = [titulo, "", ...paragrafos.map((p) => p.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&")), botao ? `${botao.texto}: ${botao.url}` : ""].join("\n");
  return { html, texto };
}

const conta = (siteId: string) => `${SITE_URL}/conta/sites/${siteId}`;

export function compraConfirmada(o: { nome: string; endereco: string; siteId: string; valorCent: number; renovaEm: string }): Email {
  const m = moldura("O seu site está online", [
    `Recebemos o pagamento de <b>${esc(eur(o.valorCent / 100))}</b>. O site <b>${esc(o.nome)}</b> já está online em <a href="${esc(o.endereco)}">${esc(o.endereco)}</a>.`,
    `O alojamento está pago até <b>${esc(data(o.renovaEm))}</b>. Pode mudar os textos, os dados e as fotos quando quiser, na sua conta.`,
  ], { texto: "Ver o meu site", url: o.endereco });
  return { assunto: `O seu site ${o.nome} está online`, ...m };
}

export function renovacaoConfirmada(o: { nome: string; siteId: string; valorCent: number; renovaEm: string }): Email {
  const m = moldura("Alojamento renovado", [
    `Recebemos o pagamento de <b>${esc(eur(o.valorCent / 100))}</b>. O alojamento do site <b>${esc(o.nome)}</b> está pago até <b>${esc(data(o.renovaEm))}</b>.`,
  ], { texto: "Ir para a minha conta", url: conta(o.siteId) });
  return { assunto: `Alojamento de ${o.nome} renovado`, ...m };
}

export function lembrete(o: { nome: string; siteId: string; dias: number; renovaEm: string; renovacaoCent: number }): Email {
  const renovacao = eur(o.renovacaoCent / 100);
  const quando = o.dias <= 1 ? "amanhã" : `daqui a ${o.dias} dias`;
  const m = moldura(`O alojamento do seu site termina ${quando}`, [
    `O alojamento do site <b>${esc(o.nome)}</b> termina em <b>${esc(data(o.renovaEm))}</b>.`,
    `Renovar custa <b>${esc(renovacao)}</b> por 12 meses, num pagamento único. Não é uma subscrição: nada é cobrado sem a sua ação.`,
    `Se não renovar, o site deixa de estar online ${DIAS_TOLERANCIA} dias depois dessa data.`,
  ], { texto: `Renovar (${renovacao})`, url: conta(o.siteId) });
  return { assunto: `O alojamento de ${o.nome} termina ${quando}`, ...m };
}

export function expirou(o: { nome: string; siteId: string; limite: string; renovacaoCent: number }): Email {
  const renovacao = eur(o.renovacaoCent / 100);
  const m = moldura("O alojamento do seu site terminou", [
    `O alojamento do site <b>${esc(o.nome)}</b> terminou. O site continua online até <b>${esc(data(o.limite))}</b>, para lhe dar tempo de renovar.`,
    `Renovar custa <b>${esc(renovacao)}</b> por 12 meses, num pagamento único.`,
  ], { texto: `Renovar (${renovacao})`, url: conta(o.siteId) });
  return { assunto: `O alojamento de ${o.nome} terminou`, ...m };
}

export function despublicado(o: { nome: string; siteId: string; renovacaoCent: number }): Email {
  const renovacao = eur(o.renovacaoCent / 100);
  const m = moldura("O seu site saiu do ar", [
    `O site <b>${esc(o.nome)}</b> deixou de estar online porque o alojamento não foi renovado.`,
    `Os seus dados e fotos continuam guardados na sua conta. Se renovar (${esc(renovacao)} por 12 meses), o site volta a estar online.`,
  ], { texto: "Renovar e voltar a pôr online", url: conta(o.siteId) });
  return { assunto: `O site ${o.nome} saiu do ar`, ...m };
}

