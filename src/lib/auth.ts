// Sessões de utilizador (Supabase Auth). Código por email, sem palavra-passe. Só corre no servidor.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export type Papel = "cliente" | "parceiro" | "admin";

export const authConfigurado = () => !!process.env.SUPABASE_URL && !!process.env.SUPABASE_KEY;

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

export async function utilizador() {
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
  };
}

export const destinoPorPapel = (p: Papel) => (p === "parceiro" ? "/parceiro" : "/conta");

// Só aceita pedidos feitos a partir do próprio site (proteção contra pedidos de outros sites).
export function origemValida(req: Request) {
  const o = req.headers.get("origin");
  if (!o) return true;
  try { return new URL(o).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host")); } catch { return false; }
}

export const emailValido = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e) && e.length <= 254;
