import { NextResponse } from "next/server";
import { sbSessao, authConfigurado, googleAtivo, origemDoPedido } from "@/lib/auth";

// Começa a entrada com Google. O regresso é tratado em /auth/callback.
export async function GET(req: Request) {
  const origem = origemDoPedido(req);
  if (!authConfigurado()) return NextResponse.redirect(new URL("/entrar?erro=indisponivel", origem));
  if (!(await googleAtivo())) return NextResponse.redirect(new URL("/entrar?erro=google", origem));
  const { data, error } = await sbSessao().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origem}/auth/callback`, skipBrowserRedirect: true },
  });
  if (error || !data?.url) return NextResponse.redirect(new URL("/entrar?erro=google", origem));
  return NextResponse.redirect(data.url);
}
