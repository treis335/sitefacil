import { NextRequest, NextResponse } from "next/server";

// nome.teudominio.com  ->  /s/nome   (um só projeto serve todos os sites)
export function middleware(req: NextRequest) {
  const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  if (!root) return NextResponse.next();
  const host = (req.headers.get("host") ?? "").split(":")[0];
  if (host !== root && host.endsWith("." + root)) {
    const sub = host.slice(0, -(root.length + 1));
    if (sub !== "www" && sub !== "app") {
      const url = req.nextUrl.clone();
      url.pathname = `/s/${sub}${req.nextUrl.pathname === "/" ? "" : req.nextUrl.pathname}`;
      return NextResponse.rewrite(url);
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|api|favicon.ico).*)"] };
