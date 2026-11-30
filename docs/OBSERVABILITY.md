# Observabilidade

> Dados das execuções de 2026-11-29. Confiança: alta para contagens; baixa para tokens (sem telemetria).

| Métrica | Valor observado |
|---|---|
| Tarefas em execução | T23–T26 (login/shell, skeletons, signup, onboarding) |
| QA visual | screenshots desktop/mobile via `scripts/visual-qa.mjs`; login/pos/products/dashboard capturados |
| Agentes paralelos | 2 coders (T1, T2) |
| Retrabalho | 1 correção de isolamento em T3; 3 sugestões de T4 aplicadas; 11 correções de docs de T6 aplicadas |
| Acceptance rate | 17/17 testes com banco; 7/7 unitários |
| Build | `next build` OK, 5 rotas |
| Commits | 16 on `dev` after T6 doc fixes |
| T5 | 2 coders paralelos; 1 divergência de import aceita; 1 erro de bundle corrigido; 1 panic de Turbopack resolvido por limpeza de cache |
| Tokens por agente | não medido — sem instrumentação |
| Cache hit rate | não medido — contexto reutilizado manualmente via `docs/` |

## Lições registradas

1. Testes que dependem de "hoje" devem receber a data como parâmetro.
2. `revalidatePath` só funciona dentro de request do Next — por isso a revalidação ficou no frontend.
3. Contagens globais em testes paralelos são frágeis; isolar por ids ou janela.
4. `cp .env.example .env` destrói configuração local existente.
5. Um servidor iniciado em background pelo agente não responde ao `Ctrl+C` do usuário.

Não há benchmark automatizado ainda; comparar estratégias é trabalho futuro.
