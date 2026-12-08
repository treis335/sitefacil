import { NextResponse } from "next/server";
import { sbSessao, authConfigurado } from "@/lib/auth";

// Quem clicar no link do email (em vez de escrever o código) entra aqui.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (authConfigurado() && code) {
    const { error } = await sbSessao().auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/conta", url.origin));
  }
  return NextResponse.redirect(new URL("/entrar?erro=link", url.origin));
}
