import { redirect } from "next/navigation";
import NomeForm from "@/components/NomeForm";
import { utilizador } from "@/lib/auth";
import { dataLonga } from "@/lib/conta";
import { EMPRESA } from "@/lib/config";

const METODOS: Record<string, string> = { google: "Google", email: "Código por email" };

export default async function Dados() {
  const u = await utilizador();
  if (!u) redirect("/entrar");
  const entradas = (u.metodos.length ? u.metodos : ["email"]).map((m) => METODOS[m] ?? m).join(", ");
  const apoio = EMPRESA.email.startsWith("[") ? null : EMPRESA.email;
  return (
    <>
      <div className="pseccao"><h2>A minha conta</h2></div>
      <div className="pgrid pgrid2">
        <section className="pcard">
          <h3>Os seus dados</h3>
          <dl className="conta-dados">
            <div><dt>Email</dt><dd>{u.email}</dd></div>
            <div><dt>Forma de entrada</dt><dd>{entradas}</dd></div>
            <div><dt>Conta criada em</dt><dd>{dataLonga(u.criadoEm)}</dd></div>
          </dl>
          <NomeForm inicial={u.nome} />
        </section>
        <section className="pcard">
          <h3>Privacidade</h3>
          <p className="nota">Pode descarregar tudo o que guardamos sobre a sua conta: dados, sites, compras e pedidos.</p>
          <a className="btn btn-sec btn-sm" href="/api/conta/exportar" download>Descarregar os meus dados</a>
          <p className="nota" style={{ marginTop: 18 }}>Para eliminar a conta ou corrigir dados, fale connosco{apoio ? <> em <a href={`mailto:${apoio}?subject=Eliminar%20a%20minha%20conta`}>{apoio}</a></> : ""}. Os sites ativos têm de ser desativados antes.</p>
        </section>
      </div>
    </>
  );
}
