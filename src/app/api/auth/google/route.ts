import { NextResponse } from "next/server";
import { sbSessao, authConfigurado } from "@/lib/auth";
import { SITE_URL } from "@/lib/config";

// Começa a entrada com Google. O regresso é tratado em /auth/callback.
export async function GET(req: Request) {
  const origem = new URL(req.url).origin;
  if (!authConfigurado()) return NextResponse.redirect(new URL("/entrar?erro=indisponivel", origem));
  const { data, error } = await sbSessao().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${SITE_URL}/auth/callback`, skipBrowserRedirect: true },
  });
  if (error || !data?.url) return NextResponse.redirect(new URL("/entrar?erro=google", origem));
  return NextResponse.redirect(data.url);
}
