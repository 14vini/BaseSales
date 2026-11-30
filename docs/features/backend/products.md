# Feature — Products (backend)

- **Código:** `backend/src/features/products/`
- **Adaptador:** `backend/src/actions/product-actions.ts`
- **Atualizado em:** 2026-11-29 · **Docs:** `3a88446` · **Code:** `6ee7ef3` · **Confiança:** alta

## Propósito

Cadastrar, editar e repor produtos. A tela `/products` consome estas funções via Server Actions.

## API pública

| Função | Entrada | Saída |
|---|---|---|
| `createProduct` | `FormData` | `ActionResult<{ id }>` |
| `updateProduct` | `FormData` (com `id`) | `ActionResult<{ id }>` |
| `restockProduct` | `FormData` (`id`, `quantity`) | `ActionResult<{ id, stockQty }>` |

## Como funciona

1. O adaptador injeta `productRepository` no use-case.
2. `parseProductForm` valida nome, categoria, preço, estoque, alerta e ativo.
3. Preço digitado em unidades maiores (`"12.90"` ou `"13,50"`) é convertido para centavos.
4. `minStockAlert` e `active` usam os defaults de `brandConfig` quando ausentes.
5. Reposição usa incremento atômico (`stockQty: { increment: quantity }`), não valor absoluto.
6. `NotFoundError` do repositório vira `Product not found.`

## Regras

- `category` deve existir em `brandConfig.categories`.
- `priceCents > 0`; `stockQty >= 0`; `minStockAlert >= 0`; quantidade de reposição `>= 1`.
- Nunca apagar produto com histórico: desativar (`active = false`).
- Use-case não importa Prisma; só a interface `ProductRepository`.

## Arquivos

`types.ts` (ProductInput), `repository.ts` (interface + implementação Prisma), `use-cases.ts` (regras).

## Testes

`backend/tests/integration.test.ts` — conversão de preço, atualização, reposição, categoria inválida e id inexistente.

## Atualizar este documento quando

Mudar validação, assinatura, regra de categoria/estoque ou repositório. Mesmo commit do código.
