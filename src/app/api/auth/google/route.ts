import { NextResponse } from "next/server";
import { sbSessao, authConfigurado, googleAtivo, origemDoPedido, proximoSeguro } from "@/lib/auth";

// Começa a entrada com Google. O regresso é tratado em /auth/callback.
export async function GET(req: Request) {
  const origem = origemDoPedido(req);
  if (!authConfigurado()) return NextResponse.redirect(new URL("/entrar?erro=indisponivel", origem));
  if (!(await googleAtivo())) return NextResponse.redirect(new URL("/entrar?erro=google", origem));
  const sb = await sbSessao();
  const { data, error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origem}/auth/callback`, skipBrowserRedirect: true },
  });
  if (error || !data?.url) return NextResponse.redirect(new URL("/entrar?erro=google", origem));
  const res = NextResponse.redirect(data.url);
  const proximo = proximoSeguro(new URL(req.url).searchParams.get("next"));
  if (proximo) res.cookies.set("sf_next", proximo, { httpOnly: true, sameSite: "lax", secure: origem.startsWith("https"), maxAge: 600, path: "/" });
  return res;
}
