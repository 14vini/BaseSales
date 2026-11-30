# Feature — Auth (frontend)

- **Código:** `frontend/src/features/auth/components/login-form.tsx`, `frontend/src/app/login/page.tsx`, `frontend/src/app/layout.tsx`, `frontend/src/app/globals.css`
- **Serviços:** `frontend/src/app/actions.ts` (`login`, `logout`), `frontend/src/shared/session.ts`
- **Rota:** `/login`
- **Atualizado em:** 2026-11-29 · **Task:** T9 · **Confiança:** alta

## Propósito

Proteger o balcão com login de operador único e deixar as páginas saberem se há sessão válida. A tela de login também apresenta a marca do sistema.

## Como funciona

1. `login` lê `username`/`password` do `FormData`, valida no backend (`checkCredentials`).
2. Backend cria token HMAC com expiração de 12 h; action grava cookie `httpOnly`, `sameSite=lax`.
3. `getSession` lê o cookie via `cookies()` (async no Next 16) e verifica no backend.
4. `requireSession` redireciona para `/login` quando não há sessão.
5. `logout` apaga o cookie e redireciona.
6. A tela usa `brandConfig.logoText` e `brandConfig.tagline` para a marca; o fundo é animado apenas com CSS (gradientes + pontos), sem imagens.

## Visual

- Fonte de exibição `Outfit` via `next/font/google`, exposta como `--font-display` no layout.
- Painel esquerdo: gradiente animado, camada de pontos em `radial-gradient` e brilho pulsante.
- Painel direito: card branco arredondado com o formulário, transições de foco, erro e estado de carregamento.
- `prefers-reduced-motion: reduce` desliga as animações decorativas.

## Regras

- Toda action de produto/checkout verifica sessão antes de chamar o backend.
- `/`, `/pos`, `/products` e `/dashboard` chamam `requireSession`.
- Credenciais vêm de `STORE_USERNAME` / `STORE_PASSWORD`; segredo de `AUTH_SECRET`.
- Texto de marca vem de `brandConfig` — nunca hardcoded no componente.
- Nenhum asset de imagem é adicionado para o fundo.
- Multi-usuário e papéis ficam fora do MVP.

## Atualizar este documento quando

Mudar cookie, expiração, credenciais, redirecionamento, escopo das rotas protegidas ou identidade visual da tela. Mesmo commit do código.
