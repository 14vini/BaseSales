# Feature — Catalog (backend)

- **Código:** `backend/src/features/catalog/`
- **Adaptador:** `backend/src/queries/pos-queries.ts`
- **Atualizado em:** 2026-11-29 · **Docs:** `3a88446` · **Code:** `6ee7ef3` · **Confiança:** alta

## Propósito

Fornecer ao PDV os dados do catálogo já filtrados, prontos para a UI formatar. A página `/pos` ainda não consome este adaptador (roadmap).

## API pública

`getPosCatalog(): Promise<PosCatalog>`

`PosCatalog = { categories: [{ id, label }], products: PosCatalogProduct[] }`

## Como funciona

1. Repositório busca produtos `active: true`, ordenados por categoria e nome.
2. Use-case mapeia cada linha e calcula `lowStock` com `isLowStock` (`stockQty <= minStockAlert`).
3. Categorias vêm de `brandConfig.categories`, nunca do banco.

## Regras

- Produto inativo nunca aparece no PDV.
- Preços continuam em centavos; formatação é responsabilidade do frontend.
- Abas de categoria e busca são responsabilidade da UI, sobre estes dados.
- Use-case não importa Prisma.

## Testes

`backend/tests/queries.test.ts` — só ativos, categorias da config, flag de estoque baixo.

## Atualizar este documento quando

Mudar filtro de ativos, campos expostos ou origem das categorias. Mesmo commit do código.
