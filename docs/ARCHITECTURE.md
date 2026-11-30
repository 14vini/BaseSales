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

Exception: `/`, `/pos` and `/products` still call `prisma` directly from Server Components. The use-case/repository path is used by Server Actions, query adapters and tests. Wiring those pages to the query adapters is a roadmap item.

## Estrutura atual (migração concluída em 2026-11-29)

```
backend/src/
  shared/          config, dinheiro, validação, erros, auth, tipos
  infrastructure/  singleton do cliente Prisma (repositórios ficam em features/*/repository.ts)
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
    dashboard/       (rota em app/dashboard; componentes virão aqui se necessário)
  shared/          session, helpers
```

Client Components importam apenas `@basesales/backend/shared/brand-config` e `@basesales/backend/shared/money`. Importar o barrel deles puxaria `prisma`/`pg` para o bundle do navegador (`dns`, `fs`, `net`). Páginas e Server Actions usam o barrel normalmente.

Cada feature tem seu documento em `docs/features/backend/` ou `docs/features/frontend/`, fora de `src/`.

## Deploy

`npm run build` executa `db:generate` antes do `next build`, porque `backend/src/generated/` não é versionado. No host, configurar `DATABASE_URL`, `AUTH_SECRET`, `STORE_USERNAME`, `STORE_PASSWORD` e rodar `npm run db:deploy` para aplicar `backend/prisma/migrations/`. O seed não roda automaticamente no deploy.

## Regras de dependência

- `shared` não importa features, Prisma ou Next.
- Use-cases não importam Prisma nem Next; falam com interfaces de repositório.
- `infrastructure` cria o cliente Prisma; as interfaces são implementadas em `features/*/repository.ts`.
- `actions/` e `queries/` são adaptadores finos — apenas delegam aos use-cases com as implementações padrão.
- Server Components e Server Actions do frontend usam o barrel `@basesales/backend`. Client Components importam somente os subpaths client-safe `@basesales/backend/shared/brand-config` e `@basesales/backend/shared/money` — importar o barrel deles traria `pg` para o bundle do navegador.

## Invariantes de negócio

1. Todo valor monetário é `Int` em centavos; formatação só na apresentação.
2. `Product.category` é `String`; categorias vêm de `brandConfig`. `Product.imageUrl` é opcional (`null` mantém o tile emoji).
3. `processCheckout` valida estoque no servidor, congela `unitPriceCents` vindo do banco e desconta estoque na mesma transação.
4. Produtos inativos nunca aparecem no PDV nem na lista de estoque baixo.
5. Resumo do dia usa janela local `[00:00, 00:00 do dia seguinte)`.
