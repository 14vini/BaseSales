# Gestão de contexto

> Confiança: alta para itens validados em 2026-11-29; média para o plano alvo.

## Níveis

- **Global**: stack, monorepo, regras de dinheiro, comandos de build/teste.
- **Domínio**: PDV, produtos, checkout, dashboard, white-label.
- **Tarefa**: arquivos do escopo, critérios de aceite, descobertas da execução.

## Recuperação

1. Consultar este diretório e o código antes de investigar.
2. Reutilizar o que estiver válido.
3. Investigar só as lacunas.
4. Registrar descobertas relevantes e atualizar a data de validação.

## Confiança — template

| Campo | Uso |
|---|---|
| Origem | de onde veio a informação |
| Data da descoberta | quando foi identificada |
| Última validação | última verificação contra o código |
| Arquivos relacionados | caminhos afetados |
| Versão/referência | commit ou versão da lib |
| Nível | alta / média / baixa |

## Entradas atuais

| Informação | Origem | Validação | Arquivos | Confiança |
|---|---|---|---|---|
| Prisma 7 exige `PrismaPg` | docs oficiais + código | 2026-11-29 | `backend/prisma.config.ts`, `backend/src/infrastructure/prisma.ts` | alta |
| Backend é biblioteca, não servidor | decisão do orquestrador | 2026-11-29 | `package.json`, `next.config.ts` | alta |
| Dinheiro em centavos | regra de negócio | 2026-11-29 | `backend/prisma/schema.prisma`, `backend/src/shared/money.ts`, testes | alta |
| `recentSales` apenas do dia | brief do usuário | 2026-11-29 | `backend/src/features/dashboard/use-cases.ts`, `repository.ts` | alta |
| Banco remoto `db.prisma.io` | usuário forneceu URL | 2026-11-29 | `.env` (ignorado) | alta |

## Invalidação

Atualizar ou remover a entrada quando: arquivo relacionado mudar, versão de lib subir, decisão for revertida, ou teste que a validava falhar.
