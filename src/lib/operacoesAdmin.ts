import { sbAdmin } from "@/lib/db";

export type EstadoOperacional = "ok" | "aviso" | "erro";

export type VerificacaoOperacional = {
  id: string;
  nome: string;
  estado: EstadoOperacional;
  estadoTexto: string;
  detalhe: string;
};

const env = (nome: string) => Boolean(process.env[nome]?.trim());

export async function verificarOperacoesAdmin(): Promise<{
  verificadoEm: string;
  verificacoes: VerificacaoOperacional[];
}> {
  const verificacoes: VerificacaoOperacional[] = [];
  const supabaseConfigurado = env("SUPABASE_URL") && env("SUPABASE_KEY") && env("SUPABASE_SERVICE_KEY");

  if (!supabaseConfigurado) {
    verificacoes.push({
      id: "supabase",
      nome: "Base de dados",
      estado: "erro",
      estadoTexto: "Configuração incompleta",
      detalhe: "Faltam variáveis de ligação do Supabase.",
    });
  } else {
    try {
      const { error } = await sbAdmin().from("sites").select("id", { count: "exact", head: true });
      verificacoes.push(error
        ? { id: "supabase", nome: "Base de dados", estado: "erro", estadoTexto: "Sem ligação", detalhe: "A consulta de diagnóstico não foi concluída." }
        : { id: "supabase", nome: "Base de dados", estado: "ok", estadoTexto: "Ligação confirmada", detalhe: "A base de dados respondeu a uma consulta de leitura." });
    } catch {
      verificacoes.push({
        id: "supabase",
        nome: "Base de dados",
        estado: "erro",
        estadoTexto: "Sem ligação",
        detalhe: "Não foi possível concluir a consulta de diagnóstico.",
      });
    }
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY ?? "";
  const stripeWebhook = env("STRIPE_WEBHOOK_SECRET");
  if (!stripeKey) {
    verificacoes.push({ id: "stripe", nome: "Stripe", estado: "erro", estadoTexto: "Não configurado", detalhe: "A chave privada do Stripe não está configurada." });
  } else if (!stripeKey.startsWith("sk_test_")) {
    verificacoes.push({ id: "stripe", nome: "Stripe", estado: "erro", estadoTexto: "Modo incompatível", detalhe: "O webhook atual só aceita credenciais e eventos de teste." });
  } else {
    verificacoes.push({
      id: "stripe",
      nome: "Stripe",
      estado: stripeWebhook ? "ok" : "aviso",
      estadoTexto: stripeWebhook ? "Modo de testes configurado" : "Webhook incompleto",
      detalhe: stripeWebhook ? "A chave de teste e o segredo do webhook estão configurados. Não são pagamentos reais." : "Falta configurar o segredo do webhook.",
    });
  }

  verificacoes.push(env("RESEND_API_KEY")
    ? { id: "email", nome: "Envio de email", estado: "ok", estadoTexto: "Configurado", detalhe: "A chave do fornecedor de email está presente. O envio real não foi testado." }
    : { id: "email", nome: "Envio de email", estado: "aviso", estadoTexto: "Desativado", detalhe: "Sem RESEND_API_KEY, os emails automáticos não são enviados." });

  verificacoes.push(env("CRON_SECRET")
    ? { id: "cron", nome: "Tarefas automáticas", estado: "ok", estadoTexto: "Acesso protegido configurado", detalhe: "O segredo de autenticação está presente. Esta verificação não confirma a última execução do cron." }
    : { id: "cron", nome: "Tarefas automáticas", estado: "erro", estadoTexto: "Não configurado", detalhe: "Falta CRON_SECRET; a rota diária não aceitará a execução agendada." });

  return { verificadoEm: new Date().toISOString(), verificacoes };
}
