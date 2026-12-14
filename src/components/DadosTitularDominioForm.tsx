"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Props = { dominioId: string; dominio: string };

export default function DadosTitularDominioForm({ dominioId, dominio }: Props) {
  const router = useRouter();
  const [tipoTitular, setTipoTitular] = useState<"pessoa_singular" | "empresa">("pessoa_singular");
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [dados, setDados] = useState({
    nomeProprio: "",
    apelido: "",
    nomeEmpresa: "",
    identificadorFiscal: "",
    email: "",
    indicativoPais: "+351",
    indicativoArea: "9",
    telefone: "",
    rua: "",
    numero: "",
    codigoPostal: "",
    localidade: "",
    regiao: "",
    pais: "PT",
  });

  function atualizar(campo: keyof typeof dados, valor: string) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
  }

  async function submeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    if (!consentimento) {
      setErro("Confirme que autoriza o envio destes dados ao fornecedor de domínios.");
      return;
    }

    setAEnviar(true);
    try {
      const resposta = await fetch(`/api/dominios/${dominioId}/titular`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          consentimentoTitular: true,
          dados: {
            tipoTitular,
            nomeProprio: dados.nomeProprio,
            apelido: dados.apelido,
            ...(tipoTitular === "empresa" ? { nomeEmpresa: dados.nomeEmpresa } : {}),
            identificadorFiscal: dados.identificadorFiscal,
            email: dados.email,
            telefone: {
              indicativoPais: dados.indicativoPais,
              indicativoArea: dados.indicativoArea,
              numero: dados.telefone,
            },
            morada: {
              rua: dados.rua,
              numero: dados.numero,
              codigoPostal: dados.codigoPostal,
              localidade: dados.localidade,
              regiao: dados.regiao,
              pais: dados.pais,
            },
          },
        }),
      });
      const resultado = await resposta.json().catch(() => null);
      if (!resposta.ok) {
        setErro(resultado?.erro ?? "Não foi possível confirmar os dados. Tente novamente.");
        return;
      }
      router.refresh();
    } catch {
      setErro("Não foi possível contactar o serviço. Os dados não foram confirmados.");
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="dom-titular">
      <h4>Dados do titular do domínio</h4>
      <p className="nota">Estes dados serão enviados de forma segura ao fornecedor para preparar o registo de <strong>{dominio}</strong>. O titular indicado será o proprietário legal do domínio.</p>
      <form className="dom-form dom-titular-form" onSubmit={submeter}>
        <label htmlFor={`tipo-${dominioId}`}>Tipo de titular</label>
        <select id={`tipo-${dominioId}`} value={tipoTitular} onChange={(e) => setTipoTitular(e.target.value as typeof tipoTitular)}>
          <option value="pessoa_singular">Pessoa singular</option>
          <option value="empresa">Empresa</option>
        </select>
        <div className="dom-titular-grid">
          <label>Nome próprio do representante<input required maxLength={100} autoComplete="given-name" value={dados.nomeProprio} onChange={(e) => atualizar("nomeProprio", e.target.value)} /></label>
          <label>Apelido do representante<input required maxLength={100} autoComplete="family-name" value={dados.apelido} onChange={(e) => atualizar("apelido", e.target.value)} /></label>
          {tipoTitular === "empresa" && <label className="dom-titular-largo">Nome legal da empresa<input required maxLength={180} autoComplete="organization" value={dados.nomeEmpresa} onChange={(e) => atualizar("nomeEmpresa", e.target.value)} /></label>}
          <label>NIF / VAT<input required={dominio.endsWith(".pt")} maxLength={40} autoComplete="off" value={dados.identificadorFiscal} onChange={(e) => atualizar("identificadorFiscal", e.target.value)} /></label>
          <label>Email do titular<input required type="email" maxLength={254} autoComplete="email" value={dados.email} onChange={(e) => atualizar("email", e.target.value)} /></label>
          <label>Indicativo do país<input required maxLength={6} value={dados.indicativoPais} onChange={(e) => atualizar("indicativoPais", e.target.value)} /></label>
          <label>Indicativo de área<input required maxLength={8} value={dados.indicativoArea} onChange={(e) => atualizar("indicativoArea", e.target.value)} /></label>
          <label>Telefone<input required type="tel" maxLength={24} autoComplete="tel-national" value={dados.telefone} onChange={(e) => atualizar("telefone", e.target.value)} /></label>
          <label className="dom-titular-largo">Rua<input required maxLength={160} autoComplete="street-address" value={dados.rua} onChange={(e) => atualizar("rua", e.target.value)} /></label>
          <label>Número / fração<input required maxLength={30} value={dados.numero} onChange={(e) => atualizar("numero", e.target.value)} /></label>
          <label>Código postal<input required maxLength={24} autoComplete="postal-code" value={dados.codigoPostal} onChange={(e) => atualizar("codigoPostal", e.target.value)} /></label>
          <label>Localidade<input required maxLength={100} autoComplete="address-level2" value={dados.localidade} onChange={(e) => atualizar("localidade", e.target.value)} /></label>
          <label>Distrito / região<input maxLength={100} autoComplete="address-level1" value={dados.regiao} onChange={(e) => atualizar("regiao", e.target.value)} /></label>
          <label>País (código ISO)<input required minLength={2} maxLength={2} autoComplete="country" value={dados.pais} onChange={(e) => atualizar("pais", e.target.value.toUpperCase())} /></label>
        </div>
        <label className="dom-titular-consentimento">
          <input type="checkbox" checked={consentimento} onChange={(e) => setConsentimento(e.target.checked)} />
          <span>Autorizo o SiteFácil a transmitir estes dados à Openprovider para criar o contacto do titular e preparar o registo do domínio. Confirmo que os dados estão corretos e que o titular indicado é o proprietário legal do domínio.</span>
        </label>
        {erro && <p className="dom-erro" role="alert">{erro}</p>}
        <button className="btn" type="submit" disabled={aEnviar || !consentimento}>{aEnviar ? "A validar titular…" : "Confirmar dados do titular"}</button>
        <p className="nota">A confirmação do titular não regista nem compra o domínio. Essa etapa só será possível depois de concluídas as validações e a integração de compra.</p>
      </form>
    </div>
  );
}
