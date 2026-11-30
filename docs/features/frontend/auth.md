# Feature — Auth (frontend)

- **Código:** `frontend/src/features/auth/components/login-form.tsx`
- **Serviços:** `frontend/src/app/actions.ts` (`login`, `logout`), `frontend/src/shared/session.ts`
- **Rota:** `/login`
- **Atualizado em:** 2026-11-29 · **Docs:** `3a88446` · **Code:** `dd88545` · **Confiança:** alta

## Propósito

Proteger o balcão com login de operador único e deixar as páginas saberem se há sessão válida.

## Como funciona

1. `login` lê `username`/`password` do `FormData`, valida no backend (`checkCredentials`).
2. Backend cria token HMAC com expiração de 12 h; action grava cookie `httpOnly`, `sameSite=lax`.
3. `getSession` lê o cookie via `cookies()` (async no Next 16) e verifica no backend.
4. `requireSession` redireciona para `/login` quando não há sessão.
5. `logout` apaga o cookie e redireciona.

## Regras

- Toda action de produto/checkout verifica sessão antes de chamar o backend.
- `/`, `/pos` e `/products` chamam `requireSession`.
- Credenciais vêm de `STORE_USERNAME` / `STORE_PASSWORD`; segredo de `AUTH_SECRET`.
- Multi-usuário e papéis ficam fora do MVP.

## Atualizar este documento quando

Mudar cookie, expiração, credenciais, redirecionamento ou escopo das rotas protegidas. Mesmo commit do código.
