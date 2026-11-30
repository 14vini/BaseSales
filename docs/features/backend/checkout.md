# Feature — Checkout (backend)

- **Código:** `backend/src/features/checkout/`
- **Adaptador:** `backend/src/actions/pos-actions.ts`
- **Atualizado em:** 2026-11-29 · **Docs:** `3a88446` · **Code:** `6ee7ef3` · **Confiança:** alta

## Propósito

Registrar uma venda com segurança: validar estoque no servidor, calcular preços do banco e descontar estoque na mesma transação.

## API pública

`processCheckout(input: CheckoutInput): Promise<ActionResult<CheckoutResultData>>`

`CheckoutInput = { items: [{ productId, quantity }], paymentMethod }` — **sem preços**.

## Como funciona

1. Valida forma de pagamento contra `brandConfig.paymentMethods`.
2. Agrega linhas repetidas por `productId` (máx. 1000 unidades por produto).
3. Abre `repository.$transaction`; dentro dela lê os produtos do banco.
4. Rejeita produto inexistente, inativo ou com estoque insuficiente.
5. Congela `unitPriceCents = product.priceCents` e soma `totalCents`.
6. Cria `Sale` + `SaleItem`s e decrementa estoque com guarda `stockQty >= quantity`.
7. Se `count !== 1` em qualquer decremento, lança erro e a transação inteira reverte.

## Regras

- Preço do cliente é ignorado; todo valor vem do banco.
- Dinheiro em centavos inteiros até a formatação na UI.
- Carrinho vazio e quantidade fora de `1..1000` são rejeitados.
- Erros conhecidos (`ValidationError`, `CheckoutError`) mantêm mensagem; outros viram mensagem genérica.
- Use-case não importa Prisma; repositório expõe `$transaction`, `findProductsByIds`, `createSale`, `decrementStockIfAvailable`.

## Testes

`backend/tests/integration.test.ts` — preço adulterado, estoque insuficiente, rollback com inativo, linhas duplicadas.

## Atualizar este documento quando

Mudar regra de estoque, limites de quantidade, cálculo de total ou assinatura da transação. Mesmo commit do código.
