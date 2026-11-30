# Roadmap

> Confiança: alta para o que está feito; média para o que vem depois.

## Feito

- Banco, seed, config white-label, helpers, Server Actions, checkout atômico.
- `/products` e `/pos` funcionais com dados reais.
- Auth de operador único e proteção das actions.
- Backend de dashboard + 17 testes + build + review independente.
- Documentação externa e migração para Clean Architecture + features.

## Próximo

1. ✅ Tela `/dashboard` consumindo `getDailyDashboard` (T7).
1a. ✅ Login com fundo animado, marca configurável e transições suaves (T9).
2. PDV com abas de categoria e busca rápida; bloquear estoque 0 visualmente.
3. ✅ Revisão final da arquitetura migrada (T6) concluída e `dev` publicado no GitHub.

## Fase 2 (fora do MVP)

- Login multi-usuário com papéis e senha hasheada.
- NFC-e/SAT e integração com maquininha/PIX.
- Relatórios mensais avançados.
- Previsão de produção com IA usando os dados coletados.

## Fora de escopo deliberadamente

- Reescrita completa do código existente.
- Microsserviços, filas, cache distribuído.
- Documentação gerada automaticamente em massa.
