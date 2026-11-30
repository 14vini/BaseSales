# BaseSales — Arquitetura

> Fora de `src/`. Atualizado em 2026-11-29. Confiança: alta (validado por typecheck, 17 testes e build).

## Stack

Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind 4, PostgreSQL, Prisma 7 com `PrismaPg`. Monorepo npm com workspaces: `backend/` (pacote `@basesales/backend`) e `frontend/` (app Next).

## Modelo de execução

O backend **não é servidor**. É uma biblioteca importada pelo frontend. Um único `npm run dev` inicia o Next; pages e Server Actions chamam funções do backend no mesmo processo. PostgreSQL é o único serviço externo.

```
navegador → Server Component / Client Component → Server Action (frontend)
          → use-case (backend) → repositório → Prisma → PostgreSQL
          → revalidatePath → UI atualizada
```

## Estado atual (antes da migração para Clean Architecture)

```
backend/src/
  lib/       db, brand-config, money, validation, errors, auth, stock, action-types
  actions/   product-actions, pos-actions
  queries/   dashboard-queries, pos-queries
  index.ts   API pública
frontend/src/
  app/       rotas + actions.ts (Server Actions)
  components/ pos-cart, product-manager, login-form
  lib/       session.ts
```

## Alvo (Clean Architecture enxuta + features)

```
backend/src/
  shared/          config, dinheiro, validação, erros, auth, tipos
  infrastructure/  cliente Prisma e implementações de repositório
  features/
    products/{use-cases,repository,types}
    checkout/{use-cases,repository}
    catalog/{use-cases,repository}
    dashboard/{use-cases,repository}
  actions/         adaptadores de entrada (assinaturas atuais preservadas)
  queries/         adaptadores de leitura (assinaturas atuais preservadas)
  index.ts

frontend/src/
  app/             rotas finas + Server Actions
  features/
    pos/components
    products/components
    auth/components
    dashboard/       (reservado; UI ainda não implementada)
  shared/          session, helpers
```

## Regras de dependência

- `shared` não importa features, Prisma ou Next.
- Use-cases não importam Prisma nem Next; falam com interfaces de repositório.
- `infrastructure` implementa as interfaces com Prisma.
- `actions/` e `queries/` são adaptadores finos — apenas delegam aos use-cases com as implementações padrão.
- Frontend nunca importa arquivos internos do backend; usa somente a API pública (`@basesales/backend`).

## Invariantes de negócio

1. Todo valor monetário é `Int` em centavos; formatação só na apresentação.
2. `Product.category` é `String`; categorias vêm de `brandConfig`.
3. `processCheckout` valida estoque no servidor, congela `unitPriceCents` vindo do banco e desconta estoque na mesma transação.
4. Produtos inativos nunca aparecem no PDV nem na lista de estoque baixo.
5. Resumo do dia usa janela local `[00:00, 00:00 do dia seguinte)`.
