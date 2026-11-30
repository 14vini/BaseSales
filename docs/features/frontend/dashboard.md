# Feature — Dashboard (frontend)

- **Código:** `frontend/src/app/dashboard/page.tsx`
- **Rota:** `/dashboard`
- **Atualizado em:** 2026-11-30 · **Task:** T22 · **Confiança:** alta

## Propósito

Fechar o caixa: mostrar o faturamento do dia, as vendas, a quebra por forma de pagamento, os produtos com estoque baixo e as últimas vendas.

## Como funciona

1. Server Component com `requireSession()` e `export const dynamic = 'force-dynamic'`.
2. Chama `getDailyDashboard()` do barrel `@basesales/backend` (seguro aqui: não é Client Component).
3. Renderiza cards de receita e contagem de vendas.
4. Lista todas as formas de pagamento da config, inclusive as com zero.
5. Lista estoque baixo com etiqueta vermelha e `stockQty / minStockAlert`.
6. Lista até 10 vendas recentes com horário, forma de pagamento e itens (`quantity × name`).
7. Listas vazias têm mensagem explícita.

## Visual

Página dentro de `AppShell` (`active="dashboard"`). Métricas em uma faixa compacta com divisórias finas; pagamentos, estoque baixo e últimas vendas em uma única superfície clara com linhas `divide-line`, sem cards grandes, ícones decorativos ou números enormes. Sem tabs rotacionadas.

## Regras

- Nenhum preço é calculado no navegador; `formatCents` só formata centavos vindos do backend.
- Labels de pagamento e categoria vêm de `brandConfig`.
- `recentSales` são do dia; a página ordena por `createdAt` e limita a 10 como defesa extra.
- Nunca importar o barrel do backend em um `'use client'` — usar `shared/*`.

## Testes

Cobertura no backend: `backend/tests/queries.test.ts` (janela fixa em 2031, totais, zeros, inativos fora, itens serializáveis). A página em si não tem teste de UI ainda.

## Atualizar este documento quando

Mudar cards, seções, campos exibidos, ordenação ou rotas protegidas. Mesmo commit do código.
