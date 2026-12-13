import "server-only";

import { sbAdmin } from "@/lib/db";
import {
  cifrarDadosTitular,
  decifrarDadosTitular,
  type DadosTitularDominio,
} from "./dadosTitular";

const VALIDADE_DADOS_TITULAR_MS = 24 * 60 * 60 * 1000;

async function dominioDaConta(dominioId: string, utilizadorId: string) {
  const { data, error } = await sbAdmin()
    .from("dominios")
    .select("id, estado")
    .eq("id", dominioId)
    .eq("utilizador_id", utilizadorId)
    .maybeSingle();

  if (error) throw new Error("Não foi possível validar o domínio da conta.");
  return data;
}

/**
 * Guarda dados cifrados por um máximo de 24 horas.
 * Só permite guardar para um domínio em preparação pertencente ao utilizador autenticado.
 */
export async function guardarDadosTitularTemporarios(
  dominioId: string,
  utilizadorId: string,
  dados: DadosTitularDominio,
): Promise<void> {
  const dominio = await dominioDaConta(dominioId, utilizadorId);
  if (!dominio || dominio.estado !== "a_registar") {
    throw new Error("O domínio não está preparado para receber os dados do titular.");
  }

  const dadosCifrados = cifrarDadosTitular(dados);
  const expiraEm = new Date(Date.now() + VALIDADE_DADOS_TITULAR_MS).toISOString();
  const { error } = await sbAdmin()
    .from("dominios_dados_titular_temporarios")
    .upsert(
      { dominio_id: dominioId, dados_cifrados: dadosCifrados, expira_em: expiraEm },
      { onConflict: "dominio_id" },
    );

  if (error) throw new Error("Não foi possível guardar temporariamente os dados do titular.");
}

/**
 * Só devolve os dados ao servidor se o domínio pertencer ao utilizador indicado
 * e se o payload ainda estiver dentro do prazo.
 */
export async function obterDadosTitularTemporarios(
  dominioId: string,
  utilizadorId: string,
): Promise<DadosTitularDominio | null> {
  const dominio = await dominioDaConta(dominioId, utilizadorId);
  if (!dominio) return null;

  const { data, error } = await sbAdmin()
    .from("dominios_dados_titular_temporarios")
    .select("dados_cifrados, expira_em")
    .eq("dominio_id", dominioId)
    .maybeSingle();

  if (error) throw new Error("Não foi possível ler os dados temporários do titular.");
  if (!data) return null;

  if (new Date(data.expira_em).getTime() <= Date.now()) {
    await removerDadosTitularTemporarios(dominioId);
    return null;
  }

  return decifrarDadosTitular(data.dados_cifrados);
}

/** Apagar imediatamente depois de o contacto titular estar confirmado no fornecedor. */
export async function removerDadosTitularTemporarios(dominioId: string): Promise<void> {
  const { error } = await sbAdmin()
    .from("dominios_dados_titular_temporarios")
    .delete()
    .eq("dominio_id", dominioId);

  if (error) throw new Error("Não foi possível eliminar os dados temporários do titular.");
}

/** Limpeza diária dos registos expirados; ligar ao cron apenas depois da migração estar aplicada. */
export async function limparDadosTitularExpirados(): Promise<number> {
  const agora = new Date().toISOString();
  const { data, error } = await sbAdmin()
    .from("dominios_dados_titular_temporarios")
    .delete()
    .lt("expira_em", agora)
    .select("dominio_id");

  if (error) throw new Error("Não foi possível limpar os dados temporários expirados.");
  return data?.length ?? 0;
}
