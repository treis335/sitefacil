// Única ligação à base de dados (Supabase). O resto da app só usa `db`.
import { createClient } from "@supabase/supabase-js";
import type { Site, SiteData } from "./types";

const sb = () =>
  createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!, { auth: { persistSession: false } });

/* eslint-disable @typescript-eslint/no-explicit-any */
const paraSite = (r: any): Site => ({
  id: r.id, slug: r.slug, tipo: r.tipo, nome: r.nome, cidade: r.cidade, telefone: r.telefone,
  email: r.email, morada: r.morada, horario: r.horario, descricao: r.descricao,
  servicos: r.servicos ?? [], estado: r.estado, criadoEm: r.criado_em,
});

export const db = {
  async siteBySlug(slug: string): Promise<Site | null> {
    const { data } = await sb().from("sites").select("*").eq("slug", slug).maybeSingle();
    return data ? paraSite(data) : null;
  },
  async createSite(slug: string, d: SiteData): Promise<Site> {
    const { data, error } = await sb().from("sites").insert({ slug, ...d }).select().single();
    if (error) throw new Error(error.message);
    return paraSite(data);
  },
};
