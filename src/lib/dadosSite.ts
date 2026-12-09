import type { SiteData } from "./types";
import { getEstilo } from "./negocios";

// Dados do negócio que o cliente pode alterar depois de comprar (o endereço do site e o tipo não mudam).
export type DadosEditaveis = Pick<SiteData, "nome" | "cidade" | "telefone" | "email" | "morada" | "horario" | "instagram" | "facebook" | "tiktok" | "servicos" | "estilo">;

// eslint-disable-next-line no-control-regex
const t = (v: unknown, max: number) => (typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function limparDados(raw: unknown): { valor: DadosEditaveis } | { erro: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { erro: "Dados inválidos." };
  const r = raw as Record<string, unknown>;
  const nome = t(r.nome, 80), cidade = t(r.cidade, 60), telefone = t(r.telefone, 30);
  if (!nome || !cidade || !telefone) return { erro: "Preencha o nome, a cidade e o telefone." };
  const digitos = telefone.replace(/\D/g, "").length;
  if (digitos < 9 || digitos > 15 || /[^\d\s+().-]/.test(telefone)) return { erro: "O telefone não parece válido. Use só números, por exemplo 912 345 678." };
  const email = t(r.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "O email do negócio não parece válido." };
  const vistos = new Set<string>();
  const servicos = (Array.isArray(r.servicos) ? r.servicos : []).map((s) => t(s, 60)).filter((s) => {
    const k = s.toLowerCase();
    if (!s || vistos.has(k)) return false;
    vistos.add(k);
    return true;
  }).slice(0, 12);
  if (servicos.length === 0) return { erro: "Indique pelo menos um serviço." };
  return { valor: { nome, cidade, telefone, email, morada: t(r.morada, 160), horario: t(r.horario, 120), instagram: t(r.instagram, 120), facebook: t(r.facebook, 160), tiktok: t(r.tiktok, 120), servicos, estilo: getEstilo(typeof r.estilo === "string" ? r.estilo : undefined) } };
}

// Se a lista de serviços encolheu ou mudou, os textos guardados para serviços que já não existem deixam de valer.
export function podarServicos(textos: Record<string, string>, n: number): Record<string, string> {
  return Object.fromEntries(Object.entries(textos).filter(([k]) => { const m = /^serv\.(\d+)\./.exec(k); return !m || Number(m[1]) < n; }));
}
