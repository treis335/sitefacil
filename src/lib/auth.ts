// Sessões de utilizador (Supabase Auth). Código por email, sem palavra-passe. Só corre no servidor.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

export type Papel = "cliente" | "parceiro" | "admin";

export const authConfigurado = () => !!process.env.SUPABASE_URL && !!process.env.SUPABASE_KEY;

// O botão só aparece quando o Google está mesmo ligado no Supabase (Authentication > Providers).
export async function googleAtivo() {
  if (!authConfigurado()) return false;
  try {
    const r = await fetch(`${process.env.SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.SUPABASE_KEY! },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    return r.ok && (await r.json())?.external?.google === true;
  } catch { return false; }
}

// Endereço em que a pessoa está. O regresso tem de ser ao mesmo, porque é lá que fica o cookie da entrada.
export function origemDoPedido(req: Request) {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? url.host;
  const proto = req.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

export function sbSessao() {
  const c = cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_KEY!, {
    cookies: {
      getAll: () => c.getAll(),
      setAll: (lista) => {
        // Em páginas (só leitura) isto falha em silêncio; o middleware renova a sessão.
        try { lista.forEach(({ name, value, options }) => c.set(name, value, options)); } catch {}
      },
    },
  });
}

export const utilizador = cache(async function utilizador() {
  cookies(); // depende sempre do pedido: nunca é calculado nem guardado na compilação
  if (!authConfigurado()) return null;
  const sb = sbSessao();
  const { data } = await sb.auth.getUser();
  const u = data.user;
  if (!u) return null;
  const { data: p } = await sb.from("perfis").select("papel, nome, codigo_ref").eq("id", u.id).maybeSingle();
  return {
    sb,
    id: u.id,
    email: u.email ?? "",
    papel: (p?.papel ?? "cliente") as Papel,
    nome: (p?.nome ?? "") as string,
    codigoRef: (p?.codigo_ref ?? null) as string | null,
    metodos: ((u.app_metadata?.providers as string[] | undefined) ?? []) as string[],
    criadoEm: u.created_at,
  };
});

export const destinoPorPapel = (p: Papel) => (p === "parceiro" ? "/parceiro" : "/conta");

// Só aceita pedidos feitos a partir do próprio site (proteção contra pedidos de outros sites).
export function origemValida(req: Request) {
  const o = req.headers.get("origin");
  if (!o) return true;
  try { return new URL(o).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; }
}

export const emailValido = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e) && e.length <= 254;

// Para onde voltar depois de entrar (ex.: continuar a compra). Só aceita caminhos internos conhecidos.
export function proximoSeguro(n: string | null | undefined): string | null {
  if (!n) return null;
  return /^\/(comprar\/[a-z0-9-]+(\?[a-z0-9=&%_-]*)?|conta(\/[a-z0-9\/-]*)?)$/i.test(n) ? n : null;
}
