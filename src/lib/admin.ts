// Autenticação simples do administrador: palavra-passe em ADMIN_PASSWORD + cookie assinado.
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const pw = () => process.env.ADMIN_PASSWORD ?? "";
export const adminConfigurado = () => pw().length >= 8 && !!process.env.SUPABASE_SERVICE_KEY;
const h = (v: string) => createHmac("sha256", "sitefacil-admin-v1").update(v).digest();
const igual = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export const passwordCerta = (p: string) => igual(h(p), h(pw()));
export const tokenAdmin = () => h("sessao:" + pw()).toString("hex");
export const ehAdmin = () => {
  if (!adminConfigurado()) return false;
  return igual(Buffer.from(cookies().get("sf_admin")?.value ?? ""), Buffer.from(tokenAdmin()));
};
