# Design system — BaseSales

> External documentation. Updated 2026-12-23. Source: `frontend/src/app/globals.css`, `frontend/src/shared/ui/`. Confidence: high.

## Direction

Calm light base with a single green accent: near-white canvas, white surfaces, hairline borders, one soft elevation, short motion. Green means brand action or active state only; red/green/amber/blue stay reserved for status meaning. Login keeps the mint halftone brand moment.

## Tokens (Tailwind 4 `@theme`)

| Group | Tokens |
|---|---|
| Colors | `page #F7F7F4`, `surface #FFFFFF`, `surface-soft #F0F0EC`, `text-primary #1C1C1A`, `text-secondary #66665F`, `text-tertiary #9A9A92`, `line #E2E2DC`, `line-strong #C9C9C1`, `brand #1E7A4B`, `brand-hover #176140`, `brand-pressed #125033`, `brand-soft #E7F3EB`, `brand-ink #145C38`, `on-brand #FFFFFF` |
| Status | `success` = brand family, `warning #9A6210 / #FBF1DC`, `danger #B23A2E / #FBECEA`, `info #3B5A73 / #EAF0F5` |
| Type | `display 28/32 700`, `title 20/26 600`, `body 15/22 400`, `body-strong 15/22 600`, `caption 13/18 500`, `micro 11/14 600 uppercase` — one family (`Outfit`) |
| Spacing | 4 / 8 / 12 / 16 / 24 |
| Radii | `field 10`, `card 14`, `panel 18`, `shell 24`, `chip 999` |
| Shadows | `shadow-1` (raised controls/cards), `shadow-2` (dialogs, sheets, toasts) |
| Motion | `120ms` press, `180ms` hover, `240ms` enter, `400ms` toast |

Dark mode is a derived neutral palette (`[data-theme='dark']`), never a literal inversion.

## Components in `shared/ui/`

| Component | Role |
|---|---|
| `AppShell` | light floating rail (horizontal labels), full-bleed mint halftone band, sticky search pill, sign-out and theme toggle |
| `Button`, `IconButton` | primary/secondary/ghost (accent/outline kept as aliases), loading state, no sheen/ripple |
| `Input`, `SearchField` | 40px field, focus ring in brand-soft, invalid state |
| `Panel`, `Row` | surface container and 48px list row with selected/disabled/loading states |
| `Badge` | soft semantic tones, never solid |
| `CategoryTabs` | underline or pill tabs, optional counts, keyboard navigation |
| `OrderPanel`, `QtyStepper`, `ProductCard` | sale panel, clamped stepper, uniform product card |
| `Dialog`, `Toast`, `ToastHost` | modal with focus trap, semantic toast, stack of max 3 |
| `Skeleton`, `EmptyState` | shared loading geometry and quiet empty text |

## Rules

1. Use tokens, never raw hex in components.
2. Rail labels horizontal; no rotated text.
3. No image assets in the UI; product images come from `imageUrl` or local SVG placeholders.
4. Client boundary only where interaction exists. Client Components import `@basesales/backend/shared/*`, never the barrel.
5. Login keeps its own classes in `login.css` and the halftone concept.
6. Reduced motion always has a static fallback.
7. Six type sizes only; no ad-hoc `text-[10px]`-style values.

## Update rule

When adding or changing a token or shared component, update this document in the same commit.
