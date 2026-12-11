/* eslint-disable @typescript-eslint/no-explicit-any */
import { exigirAdmin } from "@/lib/admin";
import { listarRegisto } from "@/lib/dbAdmin";
import { ROTULOS } from "@/lib/versaoSite";

const ACOES: Record<string, string> = { editar_site: "Editou um site", suspender_site: "Colocou um site offline", publicar_site: "Voltou a publicar um site", renovar_site: "Registou uma renovação", responder_pedido: "Respondeu a um pedido", mudar_papel: "Mudou o papel de uma conta" };
const quando = (d: string) => new Date(d).toLocaleString("pt-PT", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default async function Registo() {
  await exigirAdmin();
  let lista: any[] = []; let falha = "";
  try { lista = await listarRegisto(); } catch (e) { falha = (e as Error).message; }
  return (
    <>
      <div className="pseccao"><h2>Registo do administrador</h2></div>
      <p className="nota">Tudo o que se altera no admin fica aqui: quem, quando e o que mudou. Só os administradores veem esta página.</p>
      {falha && <p className="erro">Não foi possível ler o registo. Falta correr o SQL <code>20261213000000_registo_admin.sql</code> no Supabase? ({falha})</p>}
      {!falha && lista.length === 0 && <div className="pcard"><p className="nota">Ainda não há ações registadas.</p></div>}
      <div className="pgrid">
        {lista.map((r) => (
          <article key={r.id} className="pcard reg">
            <div className="psite-topo"><h3>{ACOES[r.acao] ?? r.acao}</h3><span className="nota">{quando(r.quando)}</span></div>
            <p className="nota">Por <b>{r.admin}</b> · {r.alvo}</p>
            {Array.isArray(r.detalhe?.alteracoes) && (
              <ul className="dlg-dif">{r.detalhe.alteracoes.map((a: any) => (<li key={a.campo}><b>{ROTULOS[a.campo] ?? a.campo}</b><span className="antes">{a.antes || "(vazio)"}</span><span className="depois">{a.depois || "(vazio)"}</span></li>))}</ul>
            )}
            {r.acao === "mudar_papel" && r.detalhe?.antes && <p className="nota">{r.detalhe.antes.papel} → <b>{r.detalhe.depois?.papel}</b>{r.detalhe.depois?.codigo ? ` · código ${r.detalhe.depois.codigo}` : ""}</p>}
            {r.acao === "renovar_site" && <p className="nota">+12 meses · pago por {r.detalhe?.metodo}</p>}
            {r.acao === "responder_pedido" && r.detalhe?.resposta && <p className="nota">“{r.detalhe.resposta}”</p>}
          </article>
        ))}
      </div>
    </>
  );
}
