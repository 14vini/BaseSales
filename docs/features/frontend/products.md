# Feature — Products (frontend)

- **Código:** `frontend/src/features/products/components/product-manager.tsx`
- **Rota:** `frontend/src/app/products/page.tsx`
- **Atualizado em:** 2026-11-30 · **Task:** T20 · **Confiança:** alta

## Propósito

Cadastrar/editar produtos e repor estoque rapidamente pela tabela.

## Como funciona

1. A página lê produtos com Prisma (Server Component) e passa ao componente cliente.
2. A tabela mostra nome, categoria, preço, estoque e status ativo/inativo.
3. `stockQty <= minStockAlert` recebe destaque vermelho e etiqueta "low".
4. Cada linha tem campo de quantidade e botão **+ stock** (delta positivo).
5. O formulário cria ou edita; `Edit` carrega os dados, `Cancel` limpa.
6. Chamadas passam pelas Server Actions de `app/actions.ts`.

## Visual

Página dentro de `AppShell` (`active="products"`), canvas monocrômico. A listagem é uma tabela densa: uma linha por produto com divisórias finas, sem cards por linha; colunas compartilhadas com o cabeçalho sticky. `stockQty <= minStockAlert` recebe badge com contorno preto. Formulário lateral enxuto com campos de borda fina e botão pill preto. Sem tabs rotacionadas e sem imagens de estoque.

O formulário possui um campo opcional **Image URL**: vazio vira `null`; URLs http(s) aparecem como miniatura na linha do produto e no card do POS, senão o tile emoji é usado.

## Regras

- Campo `price` usa unidades maiores; a conversão para centavos é do backend.
- `active` é um `select` com `true`/`false` (não checkbox) para evitar ambiguity de FormData.
- Categorias vêm de `brandConfig.categories`.
- Desativar não apaga histórico de vendas.

## Atualizar este documento quando

Mudar colunas, alerta de estoque, formulário ou ações chamadas. Mesmo commit do código.
