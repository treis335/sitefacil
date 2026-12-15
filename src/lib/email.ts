/* eslint-disable @typescript-eslint/no-explicit-any */
// Envio de emails pelo Resend (API REST, sem pacote). Só servidor.
// A reserva persistente e a chave idempotente do fornecedor protegem contra eventos/cron repetidos.
import { sbAdmin } from "./db";
import { MARCA, SITE_URL, siteUrl } from "./config";

export const emailAtivo = () => !!process.env.RESEND_API_KEY;
const DE = () => process.env.EMAIL_FROM || `${MARCA} <onboarding@resend.dev>`;
const log = (m: string, d: Record<string, unknown> = {}) => console.error(`[email] ${m}`, JSON.stringify(d));

// Endereço completo do site (com subdomínio quando houver, senão /s/nome).
export const urlAbsoluto = (slug: string) => { const u = siteUrl(slug); return u.startsWith("http") ? u : SITE_URL + u; };

export type ResultadoEmail = "enviado" | "duplicado" | "desativado" | "falhou";

export async function enviarEmail(o: { chave: string; tipo: string; para: string; assunto: string; html: string; texto: string }): Promise<ResultadoEmail> {
  if (!o.para || !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(o.para)) { log("destinatário inválido", { tipo: o.tipo, chave: o.chave }); return "falhou"; }
  if (!emailAtivo()) { log("desativado (falta RESEND_API_KEY)", { tipo: o.tipo, chave: o.chave }); return "desativado"; }

  const sb = sbAdmin();
  // Reserva atómica. Falhas e reservas antigas podem ser retomadas; envios concluídos ficam bloqueados.
  const reserva = await sb.rpc("reservar_email", {
    p_chave: o.chave,
    p_tipo: o.tipo,
    p_para: o.para.toLowerCase(),
  });
  if (reserva.error) {
    log("não foi possível reservar o envio", { tipo: o.tipo, chave: o.chave, erro: reserva.error.message });
    return "falhou";
  }
  if (reserva.data !== true) return "duplicado";

  try {
    const base = process.env.RESEND_API_BASE || "https://api.resend.com";
    const reply = process.env.EMAIL_RESPONDER_A;
    const res = await fetch(`${base}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": o.chave.slice(0, 250) },
      body: JSON.stringify({ from: DE(), to: [o.para], subject: o.assunto, html: o.html, text: o.texto, ...(reply ? { reply_to: reply } : {}) }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);

    // O pedido foi aceite. Se a finalização falhar, a próxima tentativa reutiliza a mesma chave idempotente.
    const final = await sb.rpc("concluir_email", { p_chave: o.chave, p_sucesso: true, p_erro: null });
    if (final.error || final.data !== true) {
      log("email aceite pelo fornecedor; finalização pendente", { tipo: o.tipo, chave: o.chave });
    }
    return "enviado";
  } catch (e) {
    const mensagem = e instanceof Error ? e.message.slice(0, 160) : "falha desconhecida";
    log("falha ao enviar", { tipo: o.tipo, chave: o.chave, erro: mensagem });
    const final = await sb.rpc("concluir_email", { p_chave: o.chave, p_sucesso: false, p_erro: mensagem });
    if (final.error) log("não foi possível registar a falha", { tipo: o.tipo, chave: o.chave });
    return "falhou";
  }
}
