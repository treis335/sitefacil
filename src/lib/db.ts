// Única ligação à base de dados (Supabase). O resto da app só usa `db`.
import { createClient } from "@supabase/supabase-js";
import type { Site, SiteData } from "./types";

const sb = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!, { auth: { persistSession: false } });

/* eslint-disable @typescript-eslint/no-explicit-any */
const paraSite = (r: any): Site => ({
  id: r.id, slug: r.slug, tipo: r.tipo, nome: r.nome, cidade: r.cidade, telefone: r.telefone,
  email: r.email, morada: r.morada, horario: r.horario, descricao: r.descricao,
  servicos: r.servicos ?? [], instagram: r.instagram ?? "", facebook: r.facebook ?? "", tiktok: r.tiktok ?? "", estilo: r.estilo ?? "moderno", estado: r.estado, criadoEm: r.criado_em,
});

export const db = {
  async siteBySlug(slug: string): Promise<Site | null> {
    const { data } = await sb().from("sites").select("*").eq("slug", slug).maybeSingle();
    return data ? paraSite(data) : null;
  },
  async createSite(slug: string, d: SiteData): Promise<Site> {
    let r = await sb().from("sites").insert({ slug, ...d }).select().single();
    if (r.error && /instagram|facebook|tiktok/i.test(r.error.message)) {
      // Colunas das redes ainda não criadas (migração em falta): grava sem elas.
      const { instagram, facebook, tiktok, ...base } = d; void instagram; void facebook; void tiktok;
      r = await sb().from("sites").insert({ slug, ...base }).select().single();
    }
    if (r.error && /estilo/i.test(r.error.message)) {
      // Coluna do estilo ainda não criada (migração em falta): grava sem ela.
      const { estilo, ...base } = d; void estilo;
      r = await sb().from("sites").insert({ slug, ...base }).select().single();
    }
    if (r.error) throw new Error(r.error.message);
    return paraSite(r.data);
  },
};
