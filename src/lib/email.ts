/* eslint-disable @typescript-eslint/no-explicit-any */
// Envio de emails pelo Resend (API REST, sem pacote). Só servidor.
// Cada email tem uma "chave" única: se já foi enviado, não se envia outra vez (o Stripe repete eventos, o cron pode correr duas vezes).
import { sbAdmin } from "./db";
import { MARCA, SITE_URL, siteUrl } from "./config";

export const emailAtivo = () => !!process.env.RESEND_API_KEY;
const DE = () => process.env.EMAIL_FROM || `${MARCA} <onboarding@resend.dev>`;
const log = (m: string, d: Record<string, unknown> = {}) => console.error(`[email] ${m}`, JSON.stringify(d));

// Endereço completo do site (com subdomínio quando houver, senão /s/nome).
export const urlAbsoluto = (slug: string) => { const u = siteUrl(slug); return u.startsWith("http") ? u : SITE_URL + u; };

export type ResultadoEmail = "enviado" | "duplicado" | "desativado" | "falhou";

export async function enviarEmail(o: { chave: string; tipo: string; para: string; assunto: string; html: string; texto: string }): Promise<ResultadoEmail> {
  if (!o.para || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.para)) { log("destinatário inválido", { tipo: o.tipo, chave: o.chave }); return "falhou"; }
  if (!emailAtivo()) { log("desativado (falta RESEND_API_KEY)", { tipo: o.tipo, chave: o.chave }); return "desativado"; }
  const sb = sbAdmin();
  // 1) Reservar a chave. Se já existir, o email já foi enviado.
  const r = await sb.from("emails_enviados").insert({ chave: o.chave, tipo: o.tipo, para: o.para.toLowerCase() });
  if (r.error) {
    if ((r.error as any).code === "23505" || /duplicate|unique/i.test(r.error.message)) return "duplicado";
    log("não foi possível reservar o envio", { chave: o.chave, erro: r.error.message });
    return "falhou"; // sem registo não enviamos (podia repetir-se)
  }
  // 2) Enviar. Se falhar, liberta a chave para uma próxima tentativa.
  try {
    const base = process.env.RESEND_API_BASE || "https://api.resend.com";
    const reply = process.env.EMAIL_RESPONDER_A;
    const res = await fetch(`${base}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": o.chave.slice(0, 250) },
      body: JSON.stringify({ from: DE(), to: [o.para], subject: o.assunto, html: o.html, text: o.texto, ...(reply ? { reply_to: reply } : {}) }),
      cache: "no-store", // o Next.js guarda pedidos repetidos em cache; um email nunca pode ser "enviado" a partir da cache
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text().catch(() => "")).slice(0, 200)}`);
    return "enviado";
  } catch (e) {
    log("falha ao enviar", { tipo: o.tipo, chave: o.chave, erro: (e as Error).message });
    await sb.from("emails_enviados").delete().eq("chave", o.chave);
    return "falhou";
  }
}
