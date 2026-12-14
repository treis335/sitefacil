import { createHash, randomBytes } from "node:crypto";
import { sbAdmin } from "@/lib/db";
import type { SiteData } from "@/lib/types";

export const hashTokenProposta = (token: string) => createHash("sha256").update(token).digest("hex");
export const novoTokenProposta = () => randomBytes(32).toString("hex");

export type PropostaSite = {
  id: string;
  dados_site: SiteData;
  parceiro_ref: string;
  estado: string;
  expira_em: string;
  created_at: string;
  claimed_by: string | null;
  claimed_site_id: string | null;
};

export async function obterProposta(token: string): Promise<PropostaSite | null> {
  const { data, error } = await sbAdmin().from("propostas_sites")
    .select("id,dados_site,parceiro_ref,estado,expira_em,created_at,claimed_by,claimed_site_id")
    .eq("token_hash", hashTokenProposta(token)).maybeSingle();
  if (error) throw new Error(error.message);
  return data as PropostaSite | null;
}

export async function limparPropostasExpiradas() {
  const sb = sbAdmin();
  const agora = new Date().toISOString();
  const { error: expirarError } = await sb.from("propostas_sites").update({ estado: "expirada", updated_at: agora })
    .eq("estado", "ativa").lt("expira_em", agora);
  if (expirarError) throw new Error(expirarError.message);
  const corte = new Date(Date.now() - 90 * 86400000).toISOString();
  const { error: apagarError } = await sb.from("propostas_sites").delete()
    .in("estado", ["expirada", "cancelada"]).lt("expira_em", corte);
  if (apagarError) throw new Error(apagarError.message);
  return { expiradas: true };
}
