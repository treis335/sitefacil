"use client";
import { useRef, useState } from "react";
import { ESTILOS } from "@/lib/negocios";

type Valores = Record<string, string>;
const ROTULOS: Record<string, string> = { nome: "Nome", cidade: "Cidade", telefone: "Telefone", email: "Email do site", morada: "Morada", horario: "Horário", descricao: "Descrição", servicos: "Serviços", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", estilo: "Estilo", estado: "Estado" };

// Edição de um site pelo administrador. Fica BLOQUEADA até ser desbloqueada, mostra o que vai mudar e pede confirmação (e, para suspender, o endereço).
export default function EditorAdminForm({ action, slug, versao, inicial }: { action: (fd: FormData) => void | Promise<void>; slug: string; versao: string; inicial: Valores }) {
  const form = useRef<HTMLFormElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const [aberto, setAberto] = useState(false);
  const [mudancas, setMudancas] = useState<{ campo: string; antes: string; depois: string }[]>([]);
  const [aviso, setAviso] = useState("");
  const [ciente, setCiente] = useState(false);
  const [escrito, setEscrito] = useState("");

  const lerAtual = (): Valores => { const fd = new FormData(form.current!); const o: Valores = {}; for (const k of Object.keys(ROTULOS)) o[k] = String(fd.get(k) ?? "").replace(/\r\n/g, "\n").trim(); return o; };
  const suspende = (a: Valores) => a.estado === "suspenso" && inicial.estado !== "suspenso";

  function rever() {
    const a = lerAtual();
    const m = Object.keys(ROTULOS).filter((k) => (inicial[k] ?? "").trim() !== a[k]).map((k) => ({ campo: k, antes: inicial[k] ?? "", depois: a[k] }));
    if (!m.length) { setAviso("Não há nada alterado."); return; }
    if (!a.nome || !a.cidade || !a.telefone) { setAviso("Nome, cidade e telefone são obrigatórios."); return; }
    setAviso(""); setMudancas(m); setCiente(false); setEscrito(""); dlg.current?.showModal();
  }
  function guardar() {
    dlg.current?.close();
    (form.current!.elements.namedItem("confirmo") as HTMLInputElement).value = "sim";
    (form.current!.elements.namedItem("confirmaSlug") as HTMLInputElement).value = escrito.trim();
    form.current!.requestSubmit();
  }
  const atual = aberto && form.current ? lerAtual() : inicial;
  const pedeSlug = aberto && suspende(atual);
  const podeConfirmar = ciente && (!pedeSlug || escrito.trim() === slug);

  return (
    <form ref={form} action={action} className="form ed-admin" onSubmit={(e) => { if ((form.current!.elements.namedItem("confirmo") as HTMLInputElement).value !== "sim") e.preventDefault(); }}>
      <input type="hidden" name="slug" value={slug} /><input type="hidden" name="versao" value={versao} />
      <input type="hidden" name="confirmo" defaultValue="" /><input type="hidden" name="confirmaSlug" defaultValue="" />
      <div className={`ed-estado ${aberto ? "aberta" : ""}`}>
        <span>{aberto ? "Edição desbloqueada. Cada alteração pede confirmação." : "Edição bloqueada. Só leitura, para evitar alterações por engano."}</span>
        <button type="button" className={`btn btn-sm ${aberto ? "btn-sec" : ""}`} onClick={() => { setAberto((a) => !a); setAviso(""); if (aberto) form.current?.reset(); }}>{aberto ? "Bloquear e descartar" : "Desbloquear edição"}</button>
      </div>
      <fieldset disabled={!aberto} className="ed-campos">
        <label>Nome<input name="nome" required defaultValue={inicial.nome} /></label>
        <div className="duplo">
          <label>Cidade<input name="cidade" required defaultValue={inicial.cidade} /></label>
          <label>Telefone<input name="telefone" required defaultValue={inicial.telefone} /></label>
        </div>
        <label>Email do site<input name="email" defaultValue={inicial.email} /></label>
        <label>Morada<input name="morada" defaultValue={inicial.morada} /></label>
        <label>Horário<input name="horario" defaultValue={inicial.horario} /></label>
        <label>Descrição<textarea name="descricao" rows={4} defaultValue={inicial.descricao} /></label>
        <label>Serviços (um por linha)<textarea name="servicos" rows={6} defaultValue={inicial.servicos} /></label>
        <div className="duplo">
          <label>Instagram<input name="instagram" defaultValue={inicial.instagram} /></label>
          <label>Facebook<input name="facebook" defaultValue={inicial.facebook} /></label>
        </div>
        <label>TikTok<input name="tiktok" defaultValue={inicial.tiktok} /></label>
        <div className="duplo">
          <label>Estilo<select name="estilo" defaultValue={inicial.estilo}>{ESTILOS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}</select></label>
          <label>Estado<select name="estado" defaultValue={inicial.estado}>{inicial.estado === "pendente" && <option value="pendente">À espera de pagamento (offline)</option>}<option value="publicado">Publicado</option><option value="suspenso">Suspenso (offline)</option></select></label>
        </div>
      </fieldset>
      {aviso && <p className="erro" role="alert">{aviso}</p>}
      {aberto && <button type="button" className="btn btn-grande" onClick={rever}>Rever alterações</button>}

      <dialog ref={dlg} className="dlg dlg-largo">
        <div className="dlg-corpo">
          <h3>Confirmar alterações a {inicial.nome}</h3>
          <p className="nota">Estas alterações ficam visíveis no site e no registo do administrador.</p>
          <ul className="dlg-dif">
            {mudancas.map((m) => (<li key={m.campo}><b>{ROTULOS[m.campo]}</b><span className="antes">{m.antes || "(vazio)"}</span><span className="depois">{m.depois || "(vazio)"}</span></li>))}
          </ul>
          {pedeSlug && <label className="dlg-perigo">Vai colocar o site <b>offline</b>. Escreva o endereço <b>{slug}</b> para confirmar<input value={escrito} onChange={(e) => setEscrito(e.target.value)} autoComplete="off" /></label>}
          <label className="check"><input type="checkbox" checked={ciente} onChange={(e) => setCiente(e.target.checked)} /> Confirmo que quero alterar este site</label>
          <div className="linha">
            <button type="button" className="btn btn-sm" disabled={!podeConfirmar} onClick={guardar}>Confirmar e guardar</button>
            <button type="button" className="btn btn-sec btn-sm" onClick={() => dlg.current?.close()}>Voltar</button>
          </div>
        </div>
      </dialog>
    </form>
  );
}
