"use server";

import { revalidatePath } from "next/cache";
import { exigirAdmin } from "@/lib/admin";
import { db, sbAdmin } from "@/lib/db";
import { novaChaveIntegracao } from "@/lib/integracaoToken";

export type ResultadoCriacaoIntegracao = { ok: true; chave: string } | { ok: false; erro: string };

export async function criarIntegracao(fd: FormData): Promise<ResultadoCriacaoIntegracao> {
  const admin = await exigirAdmin();
  const nome = String(fd.get("nome") ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  const parceiroRef = String(fd.get("parceiroRef") ?? "").trim().toLowerCase();
  const scopes = [
    fd.get("propostasCreate") === "on" ? "propostas:create" : null,
    fd.get("propostasRead") === "on" ? "propostas:read" : null,
    fd.get("prospeccaoCreate") === "on" ? "prospeccao:create" : null,
    fd.get("prospeccaoRead") === "on" ? "prospeccao:read" : null,
  ].filter((scope): scope is string => Boolean(scope));
  const limite = Number(fd.get("limite") ?? 30);
  if (nome.length < 2) return { ok: false, erro: "Indique um nome com pelo menos 2 caracteres." };
  if (scopes.length === 0) return { ok: false, erro: "Selecione pelo menos uma permissão para a integração." };
  if (!Number.isInteger(limite) || limite < 1 || limite > 500) return { ok: false, erro: "O limite deve estar entre 1 e 500 pedidos por hora." };
  if (parceiroRef) {
    try {
      const parceiro = await db.parceiroPorCodigo(parceiroRef);
      if (!parceiro) return { ok: false, erro: "O código de parceiro não existe ou não está ativo." };
    } catch { return { ok: false, erro: "Não foi possível validar o parceiro." }; }
  }
  const { token, hash, prefixo } = novaChaveIntegracao();
  const { error } = await sbAdmin().from("propostas_integracoes").insert({
    nome,
    key_hash: hash,
    key_prefixo: prefixo,
    scopes,
    parceiro_ref: parceiroRef,
    limite_hora: limite,
    criado_por: admin.id ?? null,
  });
  if (error) return { ok: false, erro: "Não foi possível criar a integração. Confirme se a migration foi executada." };
  revalidatePath("/admin/integracoes");
  return { ok: true, chave: token };
}

export async function revogarIntegracao(fd: FormData) {
  await exigirAdmin();
  const id = String(fd.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await sbAdmin().from("propostas_integracoes")
    .update({ ativo: false, revogado_em: new Date().toISOString(), atualizado_em: new Date().toISOString() })
    .eq("id", id).eq("ativo", true);
  revalidatePath("/admin/integracoes");
}


export type ResultadoPermissoesIntegracao = { ok: true } | { ok: false; erro: string };

export async function atualizarScopesIntegracao(fd: FormData): Promise<ResultadoPermissoesIntegracao> {
  await exigirAdmin();
  const id = String(fd.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, erro: "Integração inválida." };
  const scopes = [
    fd.get("propostasCreate") === "on" ? "propostas:create" : null,
    fd.get("propostasRead") === "on" ? "propostas:read" : null,
    fd.get("prospeccaoCreate") === "on" ? "prospeccao:create" : null,
    fd.get("prospeccaoRead") === "on" ? "prospeccao:read" : null,
  ].filter((scope): scope is string => Boolean(scope));
  if (scopes.length === 0) return { ok: false, erro: "Selecione pelo menos uma permissão." };

  const { data, error } = await sbAdmin().from("propostas_integracoes")
    .update({ scopes, atualizado_em: new Date().toISOString() })
    .eq("id", id).eq("ativo", true)
    .select("id").maybeSingle();
  if (error || !data) return { ok: false, erro: "Não foi possível atualizar as permissões desta chave ativa." };
  revalidatePath("/admin/integracoes");
  return { ok: true };
}
