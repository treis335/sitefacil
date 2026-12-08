import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

const ZONAS_CONTA = ["/conta", "/parceiro", "/entrar"];

// 1) nome.teudominio.com  ->  /s/nome   (um só projeto serve todos os sites)
// 2) Nas páginas de conta, renova a sessão (os cookies só podem ser escritos aqui).
export async function middleware(req: NextRequest) {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  if (root) {
    const host = (req.headers.get("host") ?? "").split(":")[0];
    if (host !== root && host.endsWith("." + root)) {
      const sub = host.slice(0, -(root.length + 1));
      if (sub !== "www" && sub !== "app") {
        const url = req.nextUrl.clone();
        url.pathname = `/s/${sub}${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`;
        return NextResponse.rewrite(url);
      }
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
    await sb.auth.getUser();
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|api|favicon.ico).*)"] };
