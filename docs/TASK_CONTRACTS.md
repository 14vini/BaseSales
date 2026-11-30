# Contratos de tarefa

> Modelo usado em T1–T5. Confiança: alta.

```text
task_id: identificador estável
objective: o que deve ser entregue
assigned_agent: coder | reviewer | orquestrador
context: arquivos e fatos necessários, sem carregar o projeto inteiro
scope: arquivos exclusivos de escrita
constraints: regras técnicas e proibições
dependencies: tarefas que precisam terminar antes
deliverables: arquivos/resultados esperados
acceptance_criteria: como verificar
priority: alta | média | baixa
```

## Relatório obrigatório do agente

`status | summary | files consulted | files created/modified | decisions | relevant discoveries | problems | pending items | reusable info | next recommendations`

Respostas vagas ("concluído") não são aceitas.

## Ciclo de vida

`Pending → Assigned → Running → Completed | Failed | Blocked | Needs Review`

## Retry

1. Identificar a causa.
2. Reexecutar só a etapa afetada.
3. Preservar descobertas anteriores.
4. Limite: 2 tentativas por tarefa; depois escalar ao usuário.

## Exemplo real (T1)

`task_id=T1-dashboard-queries`, `scope=backend/src/queries/dashboard-queries.ts`, `acceptance=typecheck + janela local + todas as formas de pagamento + centavos`.
