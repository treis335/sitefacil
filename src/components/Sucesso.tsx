"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { guardarRascunho } from "@/lib/rascunhoImagens";

interface Estado { estado: string; tipo?: string; siteId?: string; nome?: string; endereco?: string; negocio?: string; aguardaReferencia?: boolean }

// Pergunta ao servidor (que só sabe o que o webhook do Stripe confirmou) até o pagamento ficar tratado.
export default function Sucesso({ sessao }: { sessao: string }) {
  const [e, setE] = useState<Estado | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativas, setTentativas] = useState(0);
  const [rever, setRever] = useState(0);

  useEffect(() => {
    setTentativas(0);
    setFalhou(false);
    setE(null);
    if (!/^cs_/.test(sessao)) { setFalhou(true); return; }
    let vivo = true, n = 0, t: ReturnType<typeof setTimeout>;
    const ver = async () => {
      try {
        const r = await fetch(`/api/stripe/estado?s=${encodeURIComponent(sessao)}`, { cache: "no-store" });
        const d: Estado = await r.json();
        if (!vivo) return;
        if (r.ok) setE(d); else setFalhou(true);
        if (r.ok && d.estado === "pago") return; // terminado
        if (r.ok && d.aguardaReferencia) return; // à espera de pagamento por referência: não vale a pena insistir
        if (r.ok && (d.estado === "falhado" || d.estado === "reembolsado")) return;
      } catch { if (!vivo) return; }
      n++; setTentativas(n);
      if (n < 20) t = setTimeout(ver, n < 5 ? 1500 : 3000); // ~1 minuto
    };
    ver();
    return () => { vivo = false; clearTimeout(t); };
  }, [sessao, rever]);

  // Pago: o rascunho guardado neste navegador já não serve.
  useEffect(() => {
    if (e?.estado === "pago" && e.tipo === "site" && e.negocio) {
      const chave = `sf_rascunho_${e.negocio}`;
      try { sessionStorage.removeItem(chave); } catch {}
      guardarRascunho(chave, null);
    }
  }, [e]);

  if (falhou && !e && !/^cs_/.test(sessao)) return <div className="pcard" role="alert"><h2>Não encontrámos este pagamento</h2><p className="nota">Se pagou, não se preocupe: o site aparece na sua conta assim que o Stripe confirmar.</p><Link className="btn" href="/conta">Ir para a minha conta</Link></div>;
  if (!e || e.estado === "desconhecido") return (
    <div className="pcard" role="status" aria-live="polite">
      <h2>{tentativas >= 20 ? "Ainda não conseguimos confirmar" : "A confirmar o pagamento…"}</h2>
      <p className="nota">{tentativas >= 20
        ? "O Stripe ainda não nos enviou confirmação. Não pague outra vez: o estado será atualizado assim que recebermos essa informação."
        : "Demora normalmente alguns segundos."}</p>
      {tentativas >= 20 && <div className="linha">
        <button type="button" className="btn btn-sec" onClick={() => setRever((n) => n + 1)}>Voltar a verificar</button>
        <Link className="btn" href="/conta">Ver a minha conta</Link>
      </div>}
    </div>
  );

  if (e.estado === "pago") return (
    <div className="pcard" role="status" aria-live="polite">
      <h2>{e.tipo === "renovacao" ? "Renovado! Mais 12 meses de alojamento" : "Pago! O seu site está online"}</h2>
      {e.endereco && <p className="nota">{e.nome}</p>}
      <div className="linha">
        {e.endereco && <a className="btn btn-grande" href={e.endereco}>Ver o meu site</a>}
        <Link className="btn btn-sec" href={e.siteId ? `/conta/sites/${e.siteId}` : "/conta"}>Ir para a minha conta</Link>
      </div>
    </div>
  );
  if (e.aguardaReferencia) return (
    <div className="pcard" role="status" aria-live="polite">
      <h2>À espera do seu pagamento</h2>
      <p className="nota">Gerámos uma referência para pagar. Use os dados que o Stripe lhe mostrou (também lhe foram enviados por email). O site fica online depois de o pagamento chegar, o que pode demorar até 1 dia útil.</p>
      <Link className="btn" href={e.siteId ? `/conta/sites/${e.siteId}` : "/conta"}>Ver na minha conta</Link>
    </div>
  );
  if (e.estado === "falhado") return (
    <div className="pcard" role="alert">
      <h2>O pagamento não foi concluído</h2>
      <p className="nota">Não foi cobrado nada. Pode tentar outra vez na sua conta.</p>
      <Link className="btn" href={e.siteId ? `/conta/sites/${e.siteId}` : "/conta"}>Voltar a tentar</Link>
    </div>
  );
  if (e.estado === "reembolsado") return <div className="pcard"><h2>Este pagamento foi reembolsado</h2><Link className="btn" href="/conta">Ir para a minha conta</Link></div>;
  return (
    <div className="pcard" role="status" aria-live="polite">
      <h2>{tentativas < 20 ? "A confirmar o pagamento…" : "Ainda a confirmar"}</h2>
      <p className="nota">{tentativas < 20 ? "Demora normalmente alguns segundos." : "O Stripe ainda não nos avisou. Não pague outra vez: o site fica online assim que o pagamento for confirmado, e verá o estado na sua conta."}</p>
      {tentativas >= 20 && <div className="linha"><button type="button" className="btn btn-sec" onClick={() => setRever((n) => n + 1)}>Voltar a verificar</button><Link className="btn" href={e.siteId ? `/conta/sites/${e.siteId}` : "/conta"}>Ver na minha conta</Link></div>}
    </div>
  );
}
