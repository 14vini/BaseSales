# Feature — Dashboard (backend)

- **Código:** `backend/src/features/dashboard/`
- **Adaptador:** `backend/src/queries/dashboard-queries.ts`
- **Atualizado em:** 2026-11-29 · **Docs:** `3a88446` · **Code:** `6ee7ef3` · **Confiança:** alta

## Propósito

Produzir, em uma única chamada, todos os números do resumo do dia para fechar o caixa.

## API pública

`getDailyDashboard(now: Date = new Date()): Promise<DashboardData>`

`DashboardData = { revenueCents, salesCount, byPaymentMethod, lowStock, recentSales }`

## Como funciona

1. `dayRange` calcula `[00:00 local, 00:00 do dia seguinte)`; a data é parâmetro para testes determinísticos.
2. Repositório traz em paralelo: totais, agrupamento por forma de pagamento, estoque baixo e últimas 10 vendas.
3. Use-case cruza o agrupamento com `brandConfig.paymentMethods`, incluindo zeros.
4. Datas viram ISO string; itens trazem nome do produto e `unitPriceCents` congelado.

## Regras

- `recentSales` são **do dia** (decisão D06), ordenadas por `createdAt desc`, `id desc`.
- `lowStock` só com produtos ativos (`stockQty <= minStockAlert`).
- Labels das formas de pagamento vêm da config.
- Totais em centavos; nenhuma divisão por 100 no backend.

## Testes

`backend/tests/queries.test.ts` — janela com data fixa em 2031, totais, zero em métodos não usados, inativos fora da lista, itens serializáveis.

## Atualizar este documento quando

Mudar janela do dia, escopo das vendas recentes, ordem ou campos retornados. Mesmo commit do código.
