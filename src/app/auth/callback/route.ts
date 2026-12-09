import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sbSessao, authConfigurado, destinoPorPapel, origemDoPedido, proximoSeguro, type Papel } from "@/lib/auth";

// Regresso do Google ou do link do email: troca o código por sessão e vai para a área certa.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const origem = origemDoPedido(req);
  const code = url.searchParams.get("code");
  if (authConfigurado() && code) {
    const sb = sbSessao();
    const { data, error } = await sb.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { data: p } = await sb.from("perfis").select("papel").eq("id", data.user.id).maybeSingle();
      const proximo = proximoSeguro(cookies().get("sf_next")?.value);
      const res = NextResponse.redirect(new URL(proximo ?? destinoPorPapel((p?.papel ?? "cliente") as Papel), origem));
      res.cookies.delete("sf_next");
      return res;
    }
  }
  // "error" na resposta = a pessoa cancelou ou o Google recusou.
  const erro = url.searchParams.get("error") ? "google" : "link";
  return NextResponse.redirect(new URL(`/entrar?erro=${erro}`, origem));
}
