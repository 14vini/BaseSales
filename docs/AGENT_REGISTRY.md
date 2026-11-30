# Registro de agentes

> Dois agentes de execução. Confiança: alta (usados em T1, T2 e T4).

| Campo | `coder` | `reviewer` |
|---|---|---|
| ID | `coder` | `reviewer` |
| Especialidade | Implementação TypeScript/Prisma em escopo fechado | Revisão independente, sem escrita |
| Responsabilidades | Criar/editar apenas arquivos do contrato; cumprir critérios de aceite | Verificar código contra o brief, não confiar no executor |
| Ferramentas | leitura, escrita, shell, typecheck | leitura, shell de validação somente leitura |
| Contexto necessário | arquivos listados no contrato + convenções do projeto | brief original, resultados, arquivos alterados |
| Limitações | não edita fora do escopo; não decide arquitetura | não edita nada; não aprova sem evidência |
| Tipos de tarefa | features, queries, adaptadores, testes | revisão pós-implementação |
| Formato de resposta | status, resumo, arquivos consultados/modificados, decisões, descobertas, problemas, pendências, reutilizável, recomendações | o mesmo, com problemas classificados em bloqueante/sugestão |

Seleção: o orquestrador escolhe o agente pelo tipo de tarefa. Nenhum agente é criado para tarefa trivial.
