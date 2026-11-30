# Orquestração

> Confiança: alta. Origem: execução das tarefas T1–T4 em 2026-11-29.

## Papéis neste ambiente

| Papel do master prompt | Como é executado aqui |
|---|---|
| Main Orchestrator | Sessão principal. Decide, planeja, consolida, valida e responde. |
| Context Manager | Função do orquestrador apoiada em `CONTEXT_MANAGEMENT.md` e neste diretório. Não é um agente separado. |
| Task Planner | Função do orquestrador. Plano proporcional à complexidade. |
| Execution Layer | Subagentes `coder` (ferramenta `subagent`, tipo `general`). |
| Evaluation Layer | Subagente `reviewer`, sem permissão de escrita. |

Não criamos agentes "de contexto" ou "de planejamento" de mentira: são responsabilidades do orquestrador, não processos extras. Isso segue o princípio "não quero mais agentes".

## Estratégia por complexidade

| Complexidade | Estratégia |
|---|---|
| Simples | Execução direta, sem subagente e sem documento novo. |
| Intermediária | 1 coder com contrato; revisão leve pelo orquestrador. |
| Complexa | Plano + T1/T2 paralelos com escopos exclusivos + consolidação + reviewer independente. |

## Regras aplicadas

- Contrato antes de delegar (ver `TASK_CONTRACTS.md`).
- Escopos de escrita exclusivos — nunca dois agentes no mesmo arquivo.
- Handoff estruturado via relatório do agente; agentes não conversam entre si.
- Reexecução só da etapa afetada; sem loops infinitos.
- Commit por tarefa concluída, com mensagem curta.

## Registro do ciclo 2026-11-29

| Tarefa | Estratégia | Resultado |
|---|---|---|
| T1 dashboard queries | coder paralelo | concluída; `getDailyDashboard` |
| T2 catálogo PDV | coder paralelo | concluída; `getPosCatalog`, `isLowStock` |
| T3 testes | orquestrador | 17 testes; correção de isolamento temporal |
| T4 revisão | reviewer independente | 1 dúvida de escopo (resolvida pelo brief) + 3 sugestões aplicadas |
| T5 documentação + migração | 2 coders paralelos + consolidação | docs criados; backend e frontend migrados; 17/17 testes; build OK |
| T6 revisão final | reviewer | pass with suggestions; no blocking defects; 11 doc fixes applied |
| T7 tela `/dashboard` | 1 coder | concluída; 6 rotas no build; doc da feature criada |
| T8 deploy prep | orquestrador | `db:generate` no build, `db:deploy`, migration inicial |
| T9–T13 login | coders + correções | concluída; full-screen hazeglow, carrossel de texto, sem moldura escura |
| T11 design system | 1 coder | tokens `@theme` + 9 componentes em `shared/ui` |
| T14 POS restyle | 1 coder | `AppShell`, abas horizontais, `ProductCard`, `OrderPanel`, checkout preservado |
| T15 demais páginas | 1 coder | home, `/products` e `/dashboard` no mesmo design system |
| T16 review UI | reviewer | 2 bloqueantes (sign-out mobile, doc de radius) + sugestões; correções aplicadas |
| T17 imagens e densidade | 1 coder | `imageUrl` opcional, cards menores, alerta de estoque alinhado |
| T18–T22 UI review + polish | reviewers e coders | revisão, correções, POS sticky, tabela de produtos, dashboard compacto |
| T23–T26 grande polish | 4 coders paralelos | login/shell Apple-futurista, skeletons, signup real, onboarding |
