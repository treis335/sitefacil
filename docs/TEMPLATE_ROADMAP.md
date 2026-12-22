# Roadmap de Modelos — SiteFácil

> Documento de referência permanente para planear, construir e validar a galeria de modelos. Atualizar este ficheiro sempre que um modelo seja iniciado, concluído, alterado ou retirado.
>
> **Princípio:** privilegiar poucos modelos excelentes, distintos e completos. Não aumentar números através de combinações artificiais de cores.

## 1. Objetivo da primeira versão

- Manter os **17 setores atualmente definidos** em `src/lib/negocios.ts`.
- Apresentar **51 opções curadas de atividade + estilo (3 por cada uma das 17 atividades)**, em vez de expor todas as combinações possíveis. Estas opções reutilizam as composições atuais; não devem ser apresentadas como 51 arquiteturas de página totalmente independentes.
- Disponibilizar, em média, **3 modelos recomendados por setor**, com setores prioritários a poderem ter 4 ou 5 quando existir variedade visual real.
- Começar com **4 estilos visuais recomendados** na experiência de escolha, distribuídos por atividade numa curadoria de três modelos. A lista atual de estilos não deve ser apagada nem renomeada sem auditoria de compatibilidade com URLs, configurações e sites já publicados.
- Disponibilizar composições estruturais distintas e reutilizáveis. Existem 17 composições principais e 17 alternativas estruturais mapeadas por atividade + estilo; a validação visual manual desktop/mobile continua pendente.
- Preservar compatibilidade com sites existentes, dados guardados, URLs, personalização, pagamentos e publicação.

## 2. Regras de produto e qualidade

1. Um modelo só é distinto se tiver composição, hierarquia, ritmo visual e tratamento de conteúdo próprios. Mudar apenas a cor, fonte ou imagem não cria um novo modelo.
2. A estrutura deve servir o setor: conteúdo, secções, chamadas à ação e ordem de informação adequados ao negócio.
3. Cada modelo deve ter identidade própria em desktop e mobile; mobile não pode ser apenas uma versão comprimida.
4. Usar imagens relevantes e consistentes. Nunca deixar imagens partidas, blocos vazios ou imagens genéricas que contradigam a atividade.
5. Garantir contraste, legibilidade, navegação por teclado, estados de foco, labels e semântica acessível.
6. Os textos de demonstração devem ser naturais em português de Portugal e não podem inventar certificações, resultados, preços, testemunhos ou garantias.
7. A pré-visualização deve representar fielmente o site que será publicado.
8. Antes de retirar ou alterar um ID de estilo/modelo, procurar referências em código, URLs, Firebase e dados persistidos. IDs existentes são contratos de compatibilidade.
9. Não copiar layouts, textos, imagens ou identidade visual de concorrentes. Usar referências externas apenas para inspiração de organização, variedade e qualidade.
10. Não declarar um modelo concluído sem testes automatizados e revisão visual desktop/mobile.

## 3. Direções de composição a desenvolver

Estas composições devem ser estruturalmente diferentes e reutilizáveis entre setores, sem apagar a identidade específica de cada atividade.

| ID de trabalho | Direção | Utilização prevista | Estado |
|---|---|---|---|
| `classic` | Clássica / confiança | Serviços locais, profissionais e negócios tradicionais; navegação clara e CTA direto | Implementado (piloto: Construção) |
| `editorial` | Editorial / imagem | Fotografia, beleza, restauração e marcas com forte componente visual; grelhas e tipografia expressivas | Implementado (piloto: Fotografia) |
| `conversion` | Conversão / serviço | Técnicos, reparações e serviços com pedido de orçamento ou contacto rápido | Implementado (piloto: Canalizador) |

**Nota técnica:** a aplicação já tem famílias estruturais por setor em `FAMILIA_TEMPLATE`. As direções-piloto são resolvidas pelo par atividade + estilo através de `getModeloDestaque`, sem adicionar um campo obrigatório a `SiteData`; sites antigos mantêm o layout-base e os IDs/URLs existentes.

## 4. Estilos visuais recomendados para a galeria inicial

A galeria deve começar com uma seleção pequena e deliberada. A seleção abaixo é uma proposta de curadoria; não implica remover os restantes IDs de `ESTILOS`.

| ID existente | Nome | Papel na seleção inicial | Estado |
|---|---|---|---|
| `moderno` | Moderno | Atual, versátil e comercial | Candidato |
| `elegante` | Elegante | Sofisticado, claro e discreto | Candidato |
| `minimal` | Minimal | Simples, funcional e muito legível | Candidato |
| `luxo` | Luxo | Premium, editorial e de detalhe | Candidato |

Os estilos `ousado`, `vidro`, `pop`, `editorial`, `natureza` e `industrial` ficam preservados enquanto se avalia se devem ser opções avançadas, variantes de modelos específicos ou estilos a consolidar. Não os apagar nesta fase.

## 5. Catálogo de setores e modelos implementados

Cada atividade aparece uma única vez na galeria. A coluna de composição principal identifica o modelo de referência; a alternativa identifica uma segunda composição estrutural, não uma nova atividade. Os IDs de atividade e estilo existentes são preservados.

| Setor / ID | Composição principal | Composição alternativa | Estado |
|---|---|---|---|
| Canalizador `canalizador` | `conversion` — Assistência imediata | `plumbing-calm` — Canalização cuidada | Implementado |
| Fotografia `fotografia` | `editorial` — Portefólio editorial | `photo-contact-sheet` — Arquivo fotográfico | Implementado |
| Construção `construcao` | `classic` — Obra de confiança | `build-showcase` — Obras em destaque | Implementado |
| Mecânico `mecanico` | `workshop` — Oficina de confiança | `workshop-clean` — Oficina essencial | Implementado |
| Eletricista `eletricista` | `technical` — Instalação inteligente | `electric-grid` — Instalações em detalhe | Implementado |
| Limpezas `limpezas` | `care` — Limpeza com cuidado | `clean-air` — Espaços cuidados | Implementado |
| Cabeleireiro `cabeleireiro` | `salon` — Atelier de cabelo | `salon-noir` — Atelier noturno | Implementado |
| Barbearia `barbearia` | `barber` — Barbearia urbana | `barber-club` — Clube do barbeiro | Implementado |
| Estética `estetica` | `studio` — Estúdio de beleza | `beauty-gallery` — Galeria de beleza | Implementado |
| Restaurante `restaurante` | `dining` — Mesa com identidade | `dining-bistro` — Bistrô contemporâneo | Implementado |
| Imobiliária `imobiliaria` | `property` — Imóveis em destaque | `property-listing` — Imóveis com destaque | Implementado |
| Pintor `pintor` | `craft` — Pintura e acabamentos | `painter-studio` — Atelier de pintura | Implementado |
| Jardinagem `jardinagem` | `landscape` — Jardins com vida | `garden-studio` — Atelier verde | Implementado |
| Lavandaria `lavandaria` | `laundry` — Lavandaria simples | `laundry-editorial` — Lavandaria urbana | Implementado |
| Personal Trainer `personal` | `fitness` — Treino à medida | `fitness-coach` — Treino com método | Implementado |
| Pastelaria `pastelaria` | `bakery` — Pastelaria artesanal | `bakery-counter` — Balcão contemporâneo | Implementado |
| Vendas Diretas `vendas-diretas` | `catalog` — Catálogo pessoal | `direct-edit` — Seleção pessoal | Implementado |

A implementação está coberta por testes de estrutura, ordem de secções e presença de regras desktop/tablet/mobile. **Implementado não significa validado visualmente**: a revisão real em browser continua pendente.
 
### Critério de prioridade

- **P1:** desenvolver primeiro, por serem atividades comuns ou com uma necessidade de conversão/identidade visual muito clara.
- **P2:** desenvolver depois da primeira ronda P1 e da validação da qualidade.
- A prioridade não significa que o setor esteja concluído ou que os modelos já existam.

## 6. Plano de execução

### Fase 0 — Auditoria e curadoria
- [ ] Inventariar todos os IDs, estilos, famílias, imagens e variantes atuais.
- [ ] Identificar modelos repetidos, fracos, incompletos ou sem imagens adequadas.
- [ ] Confirmar quais os estilos usados por sites existentes e links partilhados.
- [x] Definir 51 combinações atividade + estilo (3 por atividade) na curadoria `MODELOS_RECOMENDADOS`; não são 51 layouts independentes.
- [ ] Não quebrar IDs, URLs nem configurações persistidas.

### Fase 1 — Primeiros modelos de referência
- [x] Implementar o modelo de conversão para Canalizador (estilo Moderno).
- [x] Implementar o modelo editorial para Fotografia (estilo Luxo).
- [x] Implementar o modelo clássico para Construção (estilo Elegante).
- [ ] Validar visualmente os modelos em desktop e mobile antes de os usar como padrão.
- [x] Implementar 17 variantes estruturais secundárias, uma por atividade, mantendo os IDs de atividade e estilo existentes.
- [ ] Confirmar que os dados reais do utilizador substituem corretamente todos os conteúdos de demonstração.
- [ ] Repetir a validação visual para a segunda fornada (Mecânico, Eletricista e Limpezas).

### Fase 2 — Setores prioritários P1
- [x] Primeira fornada P1: Canalizador, Fotografia e Construção.
- [x] Segunda fornada P1: Mecânico, Eletricista e Limpezas, com layouts próprios (`workshop`, `technical`, `care`).
- [x] Terceira fornada P1: Cabeleireiro, Barbearia e Estética, com layouts próprios (`salon`, `barber`, `studio`).
- [x] Quarta fornada: Restaurante, Imobiliária e Pintor, com layouts próprios (`dining`, `property`, `craft`).
- [x] Quinta fornada: Jardinagem, Lavandaria e Personal Trainer, com layouts próprios (`landscape`, `laundry`, `fitness`).
- [x] Construir os restantes modelos P1: Pastelaria (bakery) e Vendas Diretas (catalog), com composições próprias.
- [ ] Garantir diferenças reais de layout, não apenas de paleta.
- [ ] Completar imagens, conteúdo, navegação, CTA e estados sem conteúdo opcional.
- [ ] Rever acessibilidade e desempenho.

### Fase 3 — Setores P2 e expansão controlada
- [ ] Construir os modelos P2.
- [ ] Rever a distribuição de modelos por setor com base em utilização e conversão.
- [ ] Só adicionar novos setores quando os atuais tiverem qualidade consistente.

### Fase 4 — Galeria e seleção
- [ ] Mostrar primeiro os modelos recomendados e relevantes para a atividade selecionada.
- [ ] Manter pesquisa e filtros simples; evitar dezenas de filtros.
- [ ] Distinguir claramente pré-visualização de modelo e personalização de estilo.
- [ ] Medir quais os modelos escolhidos e onde os utilizadores abandonam o fluxo.

## 7. Checklist obrigatória por modelo

- [ ] Identidade visual e composição próprias.
- [ ] Hero forte, com título, descrição e CTA adequados.
- [ ] Secções específicas da atividade e na ordem certa.
- [ ] Imagens relevantes, otimizadas e com fallback verificado.
- [ ] Tipografia, espaçamento e contraste consistentes.
- [ ] Mobile revisto em larguras pequenas e médias.
- [ ] Navegação, botões, links, formulários e telefone/WhatsApp funcionais quando aplicável.
- [ ] Estados sem imagem, sem descrição, sem serviços e sem dados opcionais testados.
- [ ] Conteúdo de demonstração em português de Portugal, sem alegações inventadas.
- [ ] Pré-visualização coerente com a publicação final.
- [ ] Testes automatizados e auditoria de assets aprovados.
- [ ] Revisão visual concluída antes de marcar como validado.

## 8. Registo de progresso

Atualizar esta secção em cada entrega. Usar apenas estes estados:

- **Por fazer** — ainda não iniciado.
- **Em desenvolvimento** — implementação em curso.
- **Implementado** — código concluído, mas ainda sem validação visual completa.
- **Validado** — testes e revisão visual desktop/mobile concluídos.
- **Adiado** — decisão consciente de não desenvolver nesta fase.

| Entrega | Estado | Notas |
|---|---|---|
| Galeria agrupada por atividade | Implementado | Pesquisa por nome/aliases, atividades únicas e três estilos recomendados por atividade; revisão visual pendente |
| Famílias estruturais por setor | Implementado | 7 famílias definidas; não equivalem às novas composições |
| Curadoria da galeria para 51 opções | Implementado | Três combinações atividade + estilo por setor; quatro estilos selecionados; IDs antigos preservados. Não equivale ainda a 51 layouts exclusivos. |
| Primeira fornada de 3 modelos-piloto | Implementado | Canalizador/conversion, Fotografia/editorial e Construção/classic; testes e auditoria adicionados; revisão visual desktop/mobile pendente |
| Segunda fornada de 3 modelos | Implementado | Mecânico/workshop, Eletricista/technical e Limpezas/care; três composições novas; revisão visual desktop/mobile pendente |
| Terceira fornada de 3 modelos | Implementado | Cabeleireiro/salon, Barbearia/barber e Estética/studio; três composições novas; revisão visual desktop/mobile pendente |
| Quarta fornada de 3 modelos | Implementado | Restaurante/dining, Imobiliária/property e Pintor/craft; três composições novas; revisão visual desktop/mobile pendente |
| Quinta fornada de 3 modelos | Implementado | Jardinagem/landscape, Lavandaria/laundry e Personal Trainer/fitness; três composições novas; revisão visual desktop/mobile pendente |
| Sexta fornada de 2 modelos P1 | Implementado | Pastelaria/bakery e Vendas Diretas/catalog; revisão visual desktop/mobile pendente |
| Direções estruturais reutilizáveis | Implementado | Dezassete layouts principais e dezassete composições alternativas no renderer; aplicados apenas aos pares atividade + estilo explicitamente mapeados |
| Restantes modelos individuais do catálogo | Por fazer | Continuar em fornadas de três, seguindo prioridades P1/P2 |
| Auditoria visual integral desktop/mobile | Por fazer | Não assumir validado sem screenshots/revisão |

## 9. Instrução de continuidade para futuros developers/agentes

Antes de alterar modelos:
1. Ler este ficheiro integralmente.
2. Consultar `src/lib/negocios.ts`, `src/components/SiteView.tsx`, a galeria e os testes/auditorias relacionados.
3. Confirmar o estado real do branch e da pull request; não assumir que alterações documentadas já estão integradas ou publicadas.
4. Escolher a próxima tarefa marcada como **Por fazer**, respeitando as prioridades.
5. Implementar apenas um conjunto coerente de alterações, acrescentar testes e atualizar este roadmap no mesmo trabalho.
6. Não declarar conclusão sem executar os testes aplicáveis e, para validação visual, inspecionar efetivamente desktop e mobile.
7. Preservar dados e compatibilidade de sites já publicados.

**Regra final:** qualidade e diferenciação acima da quantidade. A meta inicial é uma galeria curta, clara e convincente — não um contador elevado de combinações.


## Organização da galeria — decisão de UX (17/12/2026)
- A galeria principal apresenta cada atividade uma única vez.
- A seleção segue a hierarquia atividade → estilos disponíveis; nunca criar um cartão de galeria por combinação atividade/estilo.
- Depois de selecionar uma atividade, apresentar as três propostas visuais dessa atividade lado a lado, cada uma com pré-visualização e ligação à demonstração.
- A curadoria mantém 51 combinações (17 atividades × 3 estilos), mas a navegação principal é agrupada por atividade.
- A rota `/modelos?tipo=<atividade>` pode abrir a atividade já selecionada.


## Auditoria da seleção de estilos — 17/12/2026
- A demonstração de cada atividade apresenta primeiro os três estilos recomendados; os outros sete ficam em «Explorar mais», sem remover os respetivos IDs ou URLs.
- Ao abrir uma demonstração sem parâmetro `?estilo=`, o estilo inicial passa a respeitar o layout de destaque da atividade; quando não existe destaque próprio, utiliza a primeira recomendação.
- Foram verificadas as 17 rotas de demonstração no deployment de pré-visualização: resposta HTTP 200, identidade do estilo inicial esperada, imagem de hero presente e seletor de estilos disponível.
- Foram também verificadas as dez variantes de estilo na lavandaria: cada uma conserva o respetivo identificador visual, hero com imagem, título e seletor.
- Esta verificação é de renderização/estrutura servida pelo Next.js; não equivale à revisão visual manual em desktop e mobile. Essa checklist mantém-se pendente.


## Sexta fornada — Pastelaria e Vendas Diretas (17/12/2026)
- Implementado bakery para Pastelaria: hero editorial quente com tipografia serifada, vitrine de imagens e galeria em primeiro plano; serviços e contacto mantêm-se editáveis.
- Implementado catalog para Vendas Diretas: hero de consultoria, grelha de categorias/produtos e CTA de contacto. Não apresenta checkout nem disponibilidade fictícia; pedidos continuam por contacto direto.
- Os dois layouts usam os IDs de estilo existentes (elegante e moderno) e são resolvidos por atividade + estilo, sem alterar dados persistidos.
- Testes de composição e auditoria de templates atualizados. A revisão visual manual desktop/mobile continua pendente.


## Ajuste de contraste — Vendas Diretas (17/12/2026)
- Corrigida a cor do texto secundário do hero catalog para manter contraste sobre o fundo claro, incluindo quando existe fotografia do cliente.
- Ajustado o espaçamento vertical do hero com fotografia em ecrãs pequenos.
- Teste de regressão e auditoria passam a verificar explicitamente esta regra.
- Esta alteração é uma correção baseada na cascata CSS; não substitui a revisão visual manual em browser.

- Refinamento adicional: os seletores foram alinhados à estrutura real do DOM (`.site[data-layout] .st-hero.st-com-foto .st-hero-in`), garantindo que as regras desktop e mobile incidam sobre a secção correta.

## Regressões cobertas — ordem e contraste dos dois layouts P1 (17/12/2026)
- Teste de regressão confirma a ordem de secções própria de bakery e catalog.
- Auditoria estática exige os tokens de texto/fundo da Pastelaria e o contraste do CTA de Vendas Diretas.
- Mantém-se pendente a inspeção visual real em browser, nos dois formatos desktop e mobile.


## Variantes estruturais secundárias — 18/12/2026

A seleção de estilos passa a incluir, nas 17 atividades, uma segunda composição estrutural específica, para que as alternativas não dependam apenas de diferenças cromáticas:

- **Lavandaria:** `Lavandaria simples` (minimal/laundry) e `Lavandaria urbana` (moderno/laundry-editorial).
- **Mecânico:** `Oficina de confiança` (moderno/workshop) e `Oficina essencial` (minimal/workshop-clean).
- **Restaurante:** `Mesa com identidade` (luxo/dining) e `Bistrô contemporâneo` (moderno/dining-bistro).

As variantes reutilizam os IDs de atividade e estilo existentes. O renderer resolve primeiro o modelo principal e, em seguida, procura a variante alternativa. Cada nova composição tem ordem de secções, direção de arte e adaptação mobile próprias.

**Validação:** testes de regressão acrescentados para os três layouts. A validação CI completa e a revisão visual desktop/mobile permanecem pendentes; não considerar estas variantes aprovadas visualmente até à inspeção no preview.


## Sétima fornada — alternativas para Obras, Eletricidade e Limpezas (18/12/2026)
- Construção: `build-showcase` / «Obras em destaque», com direção escura e editorial, destaque de projetos e serviços.
- Eletricista: `electric-grid` / «Instalações em detalhe», com linguagem técnica, grelha visual e hierarquia de serviços.
- Limpezas: `clean-air` / «Espaços cuidados», com identidade luminosa, formas suaves e vantagens em primeiro plano.
- As três variantes reutilizam estilos e IDs existentes, sem alterar dados persistidos ou rotas.
- Ordem de secções e CSS responsivo próprios; testes de regressão acrescentados para composição e mobile.
- Estado: implementado; CI e revisão visual real desktop/mobile ainda pendentes.


## Oitava fornada — alternativas para Barbearia, Imobiliária e Jardinagem (18/12/2026)
- Barbearia: `barber-club` / «Clube do barbeiro», com identidade urbana escura, tipografia expressiva e serviços em destaque.
- Imobiliária: `property-listing` / «Imóveis com destaque», com apresentação clara de imóveis, imagens e contacto para visitas.
- Jardinagem: `garden-studio` / «Atelier verde», com linguagem orgânica, formas suaves e projetos em primeiro plano.
- As variantes reutilizam estilos e IDs existentes, sem criar atividades duplicadas na galeria nem alterar dados persistidos.
- Ordem de secções, direção visual e adaptações mobile próprias; testes de regressão acrescentados.
- Estado: implementado; CI e revisão visual manual desktop/mobile pendentes.


## Nona fornada — alternativas para Estética, Personal Trainer e Pastelaria (18/12/2026)
- Estética: `beauty-gallery` / «Galeria de beleza», com direção editorial escura, fotografia de resultados e serviços em destaque.
- Personal Trainer: `fitness-coach` / «Treino com método», com linguagem natural, foco na metodologia e acompanhamento.
- Pastelaria: `bakery-counter` / «Balcão contemporâneo», com identidade quente, produtos e serviços em primeiro plano.
- As três variantes reutilizam estilos recomendados e IDs existentes, sem criar novas atividades na galeria.
- Ordem de secções e CSS responsivo próprios; testes de regressão acrescentados para composição e mobile.
- Estado: implementado; CI da fornada e revisão visual manual desktop/mobile pendentes.


## Décima fornada — alternativas para Pintura e Vendas Diretas (18/12/2026)
- Pintor: `painter-studio` / «Atelier de pintura», com composição editorial clara, portefólio em destaque e direção orgânica.
- Vendas Diretas: `direct-edit` / «Seleção pessoal», com montra editorial, catálogo em primeiro plano e identidade violeta suave.
- As duas variantes usam estilos já existentes e recomendados para cada atividade; não criam novos setores nem alteram dados persistidos.
- Ordem de secções própria e regras responsivas desktop/tablet/mobile acrescentadas.
- Testes de regressão passam a cobrir 17 atividades com alternativas estruturais.
- Estado: implementado; CI e revisão visual manual desktop/mobile ainda por concluir.


## Nova direção universal — Editorial orgânico (22/12/2026)

- Adicionado o estilo **Orgânico**, com composição universal `organic-editorial`, acessível em qualquer atividade sem alterar os IDs existentes.
- Direção visual inspirada numa homepage editorial contemporânea: superfícies quentes, verde profundo, acento lima contido, hero fotográfico de grande escala, títulos expressivos, grelhas fotográficas e secções com bastante espaço.
- Não contém conteúdo, nomes, imagens ou referências temáticas da referência original; todos os textos e secções continuam a usar os dados editáveis do negócio selecionado.
- Ordem editorial própria: apresentação, galeria, serviços, vantagens, processo, perguntas frequentes, contacto e rodapé.
- Hero fotográfico unificado em desktop e mobile; menu e CTA mantêm as interações existentes.
- Estado: implementado; aguarda CI e revisão visual real em desktop e mobile.
