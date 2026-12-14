import { exigirAdmin } from "@/lib/admin";
import { sbAdmin } from "@/lib/db";
import IntegracoesAdmin from "./IntegracoesAdmin";

export const dynamic = "force-dynamic";

export default async function IntegracoesPage() {
  await exigirAdmin();
  const { data, error } = await sbAdmin().from("propostas_integracoes")
    .select("id,nome,key_prefixo,scopes,parceiro_ref,limite_hora,ativo,ultimo_uso_em,criado_em")
    .order("criado_em", { ascending: false }).limit(200);
  return (
    <>
      <div className="pseccao"><h2>Integrações e API</h2><span>Chaves de acesso externas</span></div>
      {error ? <div className="palerta mau">Não foi possível carregar as integrações. Execute primeiro a migration de integrações no Supabase.</div> : <IntegracoesAdmin integracoes={data ?? []} />}
    </>
  );
}
