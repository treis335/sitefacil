# SiteFácil — roadmap mestre

Este é o registo de continuidade do projeto. Atualizar em cada lote de trabalho. Estados não são inferidos: só mudar para concluído com evidência.

Legenda:
- **Preparado:** documentação/estrutura criada, integração ainda não validada.
- **Em curso:** trabalho ativo.
- **Bloqueado:** depende de acesso, decisão, credencial, migração ou fornecedor.
- **Por iniciar:** ainda sem implementação confirmada.
- **Concluído:** critérios de aceitação verificados.

## Estado de alto nível

| ID | Área | Estado | Evidência / condição |
|---|---|---|---|
| SF-001 | Aplicação Next.js / Vercel | Em curso | Código existente; requer auditoria funcional e CI |
| SF-002 | Supabase e modelo de dados | Em curso | Migrações versionadas; confirmar execução uma a uma |
| SF-003 | Stripe e ciclo de pagamento | Em curso | Não alterar sem autorização; auditar webhook e reconciliação |
| SF-004 | Criação de sites e modelos | Em curso | Inventário e testes ponta a ponta pendentes |
| SF-005 | Publicação e resolução de sites | Em curso | Confirmar fluxo real e isolamento por cliente |
| SF-006 | Domínios — arquitetura DNA | Preparado | Docs de transição e conformidade no PR #76 |
| SF-007 | DNA OTE | Bloqueado | Painel exige IP seguro para emitir credenciais |
| SF-008 | Gateway Hetzner | Planeado | Não contratar até ser necessário; estimativa inicial CPX02 + IPv4 ~6,86 €/mês antes de IVA baseada no formulário visto |
| SF-009 | DNS e SSL automáticos | Preparado / por validar | Arquitetura documentada; operação real não ativada |
| SF-010 | Renovações de domínios | Preparado / por validar | Requer DNA OTE e reconciliação |
| SF-011 | Propostas e oportunidades | Em curso | Estruturas e APIs existentes; auditoria funcional pendente |
| SF-012 | Parceiros e atribuição | Em curso | Estruturas existentes; validar permissões e fluxo |
| SF-013 | Aquisição externa | Preparado | Separação de bots/scripts externos; validar legalidade/origem |
| SF-014 | Segurança e privacidade | Em curso | Auditoria estática inicial documentada; revisão integral de rotas, RLS e testes ainda pendente |
| SF-015 | Documentação e método | Em curso | README atual, índice, arquitetura, guia, mapa de implementação e arquivo histórico versionados no PR #77 |

## Próxima sequência de execução

### Fase A — documentação e orientação
- [x] Definir arquitetura alvo e limites de responsabilidade.
- [x] Criar guia operacional.
- [x] Criar roadmap central.
- [ ] Atualizar README com navegação para a documentação.
- [ ] Rever documentação existente e remover contradições comprovadas.

### Fase B — auditoria do estado real
- [ ] Inventariar rotas, Server Actions, APIs e componentes.
- [ ] Inventariar tabelas, RLS, migrações e estado de execução conhecido.
- [ ] Mapear pagamentos, webhooks e estados.
- [ ] Mapear geração, pré-visualização e publicação de sites.
- [ ] Mapear integrações de domínios antigas e novas.
- [ ] Produzir matriz requisito → ficheiro → teste → estado.

### Fase C — fiabilidade da aplicação
- [ ] Resolver lacunas críticas identificadas na auditoria.
- [ ] Consolidar validação, autorização e tratamento de erros.
- [ ] Verificar idempotência e reconciliação.
- [ ] Cobrir fluxos críticos com testes automáticos.

### Fase D — domínios
- [ ] Confirmar a API DNA associada à conta.
- [ ] Confirmar IP whitelist e acesso OTE.
- [ ] Implementar adaptador DNA isolado.
- [ ] Testar catálogo dinâmico, disponibilidade, preços e contactos.
- [ ] Testar titularidade, registo, idempotência e reconciliação.
- [ ] Preparar DNS, associação Vercel e TLS.
- [ ] Testar renovação e notificações.
- [ ] Aprovar checklist de produção antes de qualquer operação Live.

### Fase E — lançamento
- [ ] Auditoria final de segurança e privacidade.
- [ ] Termos, política de privacidade, preços e informação de renovação.
- [ ] Verificar compatibilidade dos planos dos fornecedores com uso comercial.
- [ ] Testes ponta a ponta e plano de rollback.
- [ ] Aprovação explícita para produção.

## Bloqueios conhecidos

1. **DNA API credentials:** o painel observado indica que é necessário ativar 2FA e adicionar IP seguro antes de enviar as credenciais por email. 2FA foi ativado pelo proprietário; IP ainda não adicionado.
2. **Hetzner:** conta e projeto SiteFacil foram criados; nenhum servidor foi contratado. Não criar servidor até à fase de teste OTE e aprovação de custos.
3. **Vercel:** manter o plano atual durante desenvolvimento, mas rever termos/planos antes de utilização comercial.
4. **Supabase:** não presumir execução de migrações pendentes. Pedir confirmação ao proprietário quando a migração for necessária.
5. **PR #76:** documentação de transição DNA continua em revisão; CI observada como concluída com sucesso no commit `96d5635`; ainda não foi feito merge.\n6. **PR #77:** arquitetura e guia operacional; base retargeted para a branch do PR #76 para isolar as alterações; CI tem de ser novamente verificada após os últimos commits.

## Registo de decisões

| Data | Decisão | Consequência |
|---|---|---|
| 2026-12-14 | DNA REST API é o fornecedor alvo | Não misturar com Atak Domain API |
| 2026-12-14 | Gateway Hetzner + IPv4 fixo é o destino técnico | Sem custo até ser necessário |
| 2026-12-14 | Vercel mantém alojamento principal | Gateway apenas para chamadas DNA |
| 2026-12-14 | OTE antes de Live | Proibidas compras reais durante testes |
| 2026-12-14 | Documentação versionada na repo | Cada lote atualiza arquitetura, guia e roadmap |\n| 2026-12-14 | Auditoria estática inicial | Pontos de atenção SF-AUD-001 a SF-AUD-008 registados; alterações sensíveis ficam bloqueadas até aprovação |\n| 2026-12-14 | README antigo preservado fora da entrada principal | Instruções históricas não devem ser confundidas com o estado atual |\n| 2026-12-14 | PR #77 baseado na branch do PR #76 | Mantém os dois conjuntos de alterações separados e facilita revisão sequencial |

## Registo de trabalho

Adicionar uma entrada por PR/lote:

| Data | PR/branch | Âmbito | CI | Estado / próximo passo |
|---|---|---|---|---|
| 2026-12-14 | PR #76 — `docs/domainnameapi-compliance-prep` | Transição DNA e conformidade | Verificar estado atual | Em revisão |
| 2026-12-14 | `docs/arquitetura-e-guia-operacional` | Arquitetura global, guia e roadmap | A executar após PR | Documentação inicial |
