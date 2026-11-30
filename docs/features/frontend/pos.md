# Feature — POS (frontend)

- **Código:** `frontend/src/features/pos/components/pos-cart.tsx`
- **Rota:** `frontend/src/app/pos/page.tsx`
- **Atualizado em:** 2026-11-29 · **Docs:** `3a88446` · **Code:** `dd88545` · **Confiança:** alta

## Propósito

Tela de balcão: montar o carrinho e finalizar a venda.

## Como funciona

1. A página é Server Component: consulta `prisma.product.findMany` (ativos) e passa apenas `products` ao componente cliente. `getPosCatalog` existe como adaptador de backend, mas a página ainda não o usa (roadmap).
2. `pos-cart` agrupa produtos por categoria e mantém quantidades em estado local.
3. `+`/`-` respeitam `stockQty` (não passam do disponível).
4. Total é calculado no cliente apenas para exibição; o valor real é recalculado no backend.
5. `processCheckout` recebe só `productId`, `quantity` e `paymentMethod`.
6. Sucesso: mostra recibo, limpa carrinho; o `revalidatePath` da action atualiza estoque e cards.

## Regras

- Formas de pagamento e labels vêm de `brandConfig.paymentMethods`.
- Preço formatado com `formatCents` (BRL/pt-BR).
- Nenhum preço é enviado do cliente para o checkout.
- Abas de filtro e busca rápida ainda não existem — estão no roadmap.

## Atualizar este documento quando

Mudar carrinho, limites de quantidade, formas de pagamento ou feedback de venda. Mesmo commit do código.
