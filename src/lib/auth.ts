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

// Só lê o identificador (sub) do token para saber que perfil pedir; quem autoriza é sempre o getUser().
function idDoToken(t?: string): string | null {
  try { const j = JSON.parse(Buffer.from(t!.split(".")[1], "base64url").toString()); return typeof j.sub === "string" ? j.sub : null; } catch { return null; }
}

export const utilizador = cache(async function utilizador() {
  cookies(); // depende sempre do pedido: nunca é calculado nem guardado na compilação
  if (!authConfigurado()) return null;
  const sb = sbSessao();
  // 1) Sem rede: ler o cookie da sessão. Sem sessão, não há mais nada a fazer.
  const { data: s } = await sb.auth.getSession();
  const id = idDoToken(s.session?.access_token);
  if (!id) return null;
  // 2) Em paralelo: confirmar a sessão no Supabase (é isto que autoriza) e ler o perfil (a base de dados só o devolve ao próprio).
  const [{ data }, { data: p }] = await Promise.all([sb.auth.getUser(), sb.from("perfis").select("papel, nome, codigo_ref").eq("id", id).maybeSingle()]);
  const u = data.user;
  if (!u || u.id !== id) return null;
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

// Só aceita pedidos com Origin presente e correspondente ao host servido pela aplicação.
export function origemValida(req: Request) {
  const o = req.headers.get("origin");
  if (!o) return false;
  try {
    const origem = new URL(o);
    const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0].trim().toLowerCase();
    return origem.protocol === "https:" || origem.protocol === "http:"
      ? origem.host.toLowerCase() === host
      : false;
  } catch { return false; }
}

export const emailValido = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e) && e.length <= 254;

// Para onde voltar depois de entrar (ex.: continuar a compra). Só aceita caminhos internos conhecidos.
export function proximoSeguro(n: string | null | undefined): string | null {
  if (!n) return null;
  return /^\/(comprar\/[a-z0-9-]+(\?[a-z0-9=&%_-]*)?|conta(\/[a-z0-9\/-]*)?|admin(\/[a-z0-9\/-]*)?)$/i.test(n) ? n : null;
}
