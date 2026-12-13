// Autenticação simples do administrador: palavra-passe em ADMIN_PASSWORD + cookie assinado.
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { redirect } from "next/navigation";
import { utilizador } from "./auth";

const pw = () => process.env.ADMIN_PASSWORD ?? "";
// O admin precisa da chave de serviço. A palavra-passe é opcional (alternativa à conta de administrador).
export const adminConfigurado = () => !!process.env.SUPABASE_SERVICE_KEY;
export const senhaAtiva = () => pw().length >= 8;
// Usa um segredo exclusivo da instalação, nunca uma chave fixa incluída no código.
// A chave de serviço é obrigatória para ativar a administração e mantém a assinatura estável entre deploys.
const segredoSessao = () => process.env.SUPABASE_SERVICE_KEY ?? "";
const h = (v: string) => createHmac("sha256", segredoSessao()).update(v).digest();
const igual = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export const passwordCerta = (p: string) => igual(h(p), h(pw()));
export const tokenAdmin = () => h("sessao:" + pw()).toString("hex");
export const ehAdmin = async () => {
  if (!adminConfigurado() || !senhaAtiva()) return false;
  const cookieStore = await cookies();
  return igual(Buffer.from(cookieStore.get("sf_admin")?.value ?? ""), Buffer.from(tokenAdmin()));
};

// Quem pode administrar: a palavra-passe do admin OU uma conta com papel "admin" (atribuído por SQL). Sem a chave de serviço, ninguém.
export async function adminAtual(): Promise<{ via: "senha" | "conta"; id?: string; email?: string } | null> {
  if (!adminConfigurado()) return null;
  const u = await utilizador();
  if (u?.papel === "admin") return { via: "conta", id: u.id, email: u.email };
  if (await ehAdmin()) return { via: "senha" };
  return null;
}
export async function exigirAdmin() {
  const a = await adminAtual();
  if (!a) redirect("/admin");
  return a;
}
