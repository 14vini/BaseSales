# Design system — BaseSales POS

> External documentation. Updated 2026-11-29. Source: `frontend/src/app/globals.css`, `frontend/src/shared/ui/`. Confidence: high.

## Reference

The visual language comes from the POS reference image: peach canvas, dark rail, white rounded surfaces, orange accent, dark primary buttons. Login is the exception: full-screen animated blue halftone with typography floating on it.

## Tokens (Tailwind 4 `@theme`)

| Token | Use |
|---|---|
| `--color-page`, `--color-page-deep` | warm peach canvas and blobs |
| `--color-surface`, `--color-surface-soft` | white cards and soft rows |
| `--color-ink`, `--color-ink-soft` | primary and muted text |
| `--color-line` | thin warm-gray borders |
| `--color-accent`, `--color-accent-soft` | orange add buttons and selected states |
| `--color-stock` | low-stock warning |
| `--radius-field/tile/card/shell/rail` | 14 / 16 / 20 / 28 / 28px |
| `--shadow-card`, `--shadow-soft` | layered soft shadows |
| `--font-ui`, `--font-display`, `--font-elegant` | UI, wordmark, thin serif |

Helper classes: `.app-canvas` (CSS blobs), `.tile-gradient` (product tile placeholder), `.wordmark`.

## Components in `shared/ui/`

| Component | Role |
|---|---|
| `AppShell` | peach canvas, floating dark rail with shadow, horizontal labels, floating top bar with optional search slot, cashier badge and sign-out action; pages sit directly on the canvas (no big wrapper card) |
| `CategoryTabs` | horizontal pills; selected is dark |
| `ProductCard` | emoji tile, orange add button, name, price, low-stock meta |
| `QtyStepper` | circular minus/plus with clamping |
| `OrderPanel` | order header, item rows, summary block, dark primary button |
| `Button`, `IconButton`, `SearchField`, `EmptyState` | token-based primitives |

## Rules

1. Use tokens, never raw hex in components.
2. Rail labels are **horizontal** — no rotated/sideways tabs.
3. No image assets; product tiles are CSS gradients with emoji/letter placeholders.
4. Client boundary only where interaction exists (`CategoryTabs`, `ProductCard`, `QtyStepper`, `OrderPanel`).
5. Login keeps its own classes in `login.css`; it does not use `AppShell`.
6. Reduced-motion always has a static fallback.

## Update rule

When adding or changing a token or shared component, update this document in the same commit.
