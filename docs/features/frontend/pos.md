# Feature — POS (frontend)

- **Código:** `frontend/src/app/pos/page.tsx`, `frontend/src/features/pos/components/pos-cart.tsx`
- **Rota:** `/pos`
- **Atualizado em:** 2026-11-30 · **Task:** T19 · **Confiança:** alta

## Propósito

Tela de balcão: montar o carrinho e finalizar a venda, com a identidade visual do design system.

## Como funciona

1. `page.tsx` é Server Component: consulta produtos ativos e passa `products` ao `PosCart`.
2. `PosCart` (client) renderiza `AppShell` com `active="pos"` e um `SearchField` controlado.
3. `CategoryTabs` filtra por categoria (`All` + `brandConfig.categories`); a busca filtra por nome e label de categoria no cliente.
4. `ProductCard` mostra tile com emoji, botão laranja de adicionar, nome, preço e meta de estoque baixo. Estoque 0 não pode ser adicionado.
5. `OrderPanel` lista linhas com `QtyStepper`, subtotal, taxa zero, total, `Clear All` e botão escuro "Finalizar Venda".
6. Pills de pagamento vêm de `brandConfig.paymentMethods`. `processCheckout` recebe só `productId`, `quantity` e `paymentMethod`.
7. Sucesso: toast de recibo, carrinho limpo; `revalidatePath` atualiza estoque. Erro: toast de falha. Botão desabilitado enquanto pendente.

## Regras

- Abas são **horizontais** — nenhuma label rotacionada/deitada.
- Componentes e tokens vêm de `shared/ui` e `globals.css`; sem hex solto no componente.
- Nenhum asset de imagem; tiles são gradientes CSS com a letra inicial da categoria (ou `imageUrl` do produto).
- Preço formatado com `formatCents`; nenhum preço é enviado ao checkout.
- Client Components importam `@basesales/backend/shared/*`, nunca o barrel.
- Pagamento e Current Sale sempre visíveis: coluna direita sticky com scroll interno no desktop; barra inferior fixa com total, pagamento e "Finalizar Venda" abaixo de `xl`. Toast some após 4 s.

## Atualizar este documento quando

Mudar filtros, cards, painel de pedido, pagamentos ou feedback. Mesmo commit do código.
