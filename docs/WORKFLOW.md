# Workflow padrão

> Confiança: alta. Aplicado em todas as tarefas deste projeto.

1. Entender o objetivo e a complexidade.
2. Consultar `docs/` e o código — não reinvestigar o que já está registrado.
3. Escrever o contrato da tarefa quando houver delegação.
4. Escolher: execução direta (simples), 1 coder (intermediária) ou plano + paralelismo + reviewer (complexa).
5. Delegar com escopo exclusivo de arquivos.
6. Consolidar resultados e aplicar correções.
7. Validar: typecheck, testes, build, e receipt do reviewer quando aplicável.
8. Commit por tarefa com mensagem curta.
9. Atualizar este diretório se houver decisão ou descoberta relevante.

## Paralelização

Só quando-independente e com escopos distintos. T1/T2 foram paralelos; T3 dependeu dos contratos; T4 dependeu da consolidação.

## Convenção de commit

Mensagens imperativas curtas em inglês: `add dashboard queries`, `harden dashboard tests and ordering`, `sync lockfile`.

## Documentação por feature

- Cada feature possui `docs/features/{backend,frontend}/<feature>.md`.
- O documento traz no mínimo propósito, API, regras, arquivos, data, commit e confiança; testes e dependências são incluídos quando aplicável.
- **Toda edição de uma feature atualiza o `.md` correspondente no mesmo commit.** Se a regra mudar, atualizar também `DECISIONS.md`.
- Nunca criar `.md` dentro de `src/` — documentação fica fora do código.

## Proibições

- Não alterar arquivos fora do escopo.
- Não usar `cp .env.example .env` em projeto já configurado (sobrescreve credenciais).
- Não iniciar segundo `next dev` sem parar o primeiro.
- Não adicionar comentários explicativos longos no código (só propósito de função).
- Não colocar credenciais de produção em `.env.example`; elas ficam só no ambiente do host.
