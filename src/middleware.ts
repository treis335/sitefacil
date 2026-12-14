import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { RESERVADOS, subdominioValido } from "@/lib/subdominio";
import { codigoParceiroValido } from "@/lib/referenciaParceiro";

const ZONAS_CONTA = ["/conta", "/parceiro", "/entrar", "/admin"];

// Guarda a referência sem a expor ao JavaScript do browser.
// A validade do parceiro é sempre confirmada no servidor no momento da compra.
function guardarReferencia(req: NextRequest, res: NextResponse) {
  if (req.nextUrl.pathname.startsWith("/proposta/")) {\n    res.headers.set("Cache-Control", "private, no-store, max-age=0");\n    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");\n  }\n  const codigo = req.nextUrl.searchParams.get("ref")?.trim().toLowerCase() ?? "";
  if (codigoParceiroValido(codigo)) {
    res.cookies.set("sf_ref", codigo, {
      httpOnly: true,
      secure: req.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
  }
  return res;
}

// 1) nome.teudominio.com -> /s/nome
// 2) Nas páginas de conta, renova a sessão.
// 3) Regista a referência de parceiro durante 30 dias.
export async function middleware(req: NextRequest) {
  const root = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "").toLowerCase();
  if (root) {
    const host = (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
    if (host !== root && host.endsWith("." + root)) {
      const sub = host.slice(0, -(root.length + 1));
      if (subdominioValido(sub)) {
        const url = req.nextUrl.clone();
        url.pathname = `/s/${sub}${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`;
        return guardarReferencia(req, NextResponse.rewrite(url));
      }
      if (!RESERVADOS.has(sub)) return new NextResponse("Site não encontrado", { status: 404 });
    }
  }
  const p = req.nextUrl.pathname;
  if (ZONAS_CONTA.some((z) => p === z || p.startsWith(z + "/")) && process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
    let res = NextResponse.next({ request: req });
    const sb = createServerClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (lista) => {
          lista.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          lista.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    });
    await sb.auth.getSession();
    res.headers.set("Cache-Control", "private, no-store");
    return guardarReferencia(req, res);
  }
  return guardarReferencia(req, NextResponse.next());
}

export const config = { matcher: ["/((?!_next|api|favicon.ico).*)"] };
