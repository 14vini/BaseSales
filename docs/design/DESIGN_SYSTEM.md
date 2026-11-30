# Design system — BaseSales POS

> External documentation. Updated 2026-11-29. Source: `frontend/src/app/globals.css`, `frontend/src/shared/ui/`. Confidence: high.

## Reference

The app now follows a restrained monochrome/luxury direction: near-white canvas, black rail, white surfaces, hairline borders, black primary actions. Only the login keeps the animated blue halftone background.

## Tokens (Tailwind 4 `@theme`)

| Token | Use |
|---|---|
| `--color-page`, `--color-page-deep` | near-white canvas and subtle gray blobs |
| `--color-surface`, `--color-surface-soft` | white surfaces and light-gray rows |
| `--color-ink`, `--color-ink-soft` | black primary text and muted gray |
| `--color-line` | hairline gray borders |
| `--color-accent`, `--color-accent-soft` | black primary actions and light-gray selected states |
| `--color-stock` | low-stock emphasis in black, not color |
| `--radius-field/tile/card/shell/rail` | 14 / 16 / 20 / 28 / 28px |
| `--shadow-card`, `--shadow-soft` | layered soft shadows |
| `--font-ui`, `--font-display`, `--font-elegant` | UI, wordmark, thin serif |

Helper classes: `.app-canvas` (CSS blobs), `.tile-gradient` (product tile placeholder), `.wordmark`.

## Components in `shared/ui/`

| Component | Role |
|---|---|
| `AppShell` | near-white canvas, floating dark rail with shadow, horizontal labels, sticky glass top bar (`backdrop-blur-xl saturate-150`) with optional search slot, cashier badge and sign-out; pages sit directly on the canvas |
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
6. Product images are optional: `imageUrl` or a local monochrome SVG placeholder from `public/products/`. No emoji tiles.
6. Reduced-motion always has a static fallback.

## Update rule

When adding or changing a token or shared component, update this document in the same commit.
