# dil-ui Roadmap & Milestones

`dil-ui` is a standalone, multi-theme React 19 component library. This repository is the single source of truth for library components, theme presets, accessibility contracts, and releases.

## Milestone Status

| Milestone | Status | Highlights |
| --- | --- | --- |
| **`v0.2.0`** | **Shipped** | Packaged ESM/CJS/types, component-scoped CSS (`:where(.dil-ui-scope)` + private Tailwind properties), WCAG AA (≥ 4.5:1) `--dil-color-*-text` & foreground tokens, SSR theme tokens, `Alert`, and fixed `Typewriter` intrinsic `ch` width. |
| **`v0.3.0`** | **Shipped** | Semantic `Badge` status variants (`success`, `warning`, `danger`) with automated ≥ 4.5:1 contrast tests, neutral Swiss `editorial` built-in preset, and keyboard-/touch-accessible `MediaCarousel` primitive. |
| **`v1.0.0`** | **Shipped (`latest`)** | Frozen public React 19 API, AI-readable `llms.txt` (`dil-ui/llms.txt`, verified in `prepack`), `ThemeProvider` / `ThemeScope` `className` forwarding, `NeoNavbar` closed-drawer overflow fix, and live second-consumer verification in Astro 5 (`dil-ui-showcase`). |
| **`v1.x` Next** | **Active Backlog** | Optional reusable formatted-text/rich-text primitive, additional domain-neutral presets, and decorative surface helpers (`dil-ui-showcase` per-component API explorer shipped on `feat/component-api-docs`). |

## Live Showcase & Companion Docs (`dil-ui-showcase`)

The standalone **Astro 5 + React 19** documentation and interactive showcase app consumes published `dil-ui@1.0.0` directly from npm:

- **Live Showcase:** [dil-ui-showcase.vercel.app](https://dil-ui-showcase.vercel.app/)
- **Component API Explorer & Playgrounds:** [dil-ui-showcase.vercel.app/components](https://dil-ui-showcase.vercel.app/components)
- **AI Agent API Reference (`llms.txt`):** [dil-ui-showcase.vercel.app/llms.txt](https://dil-ui-showcase.vercel.app/llms.txt)
- **Host CSS Isolation Proof:** [dil-ui-showcase.vercel.app/isolation](https://dil-ui-showcase.vercel.app/isolation)
- **Repository:** [github.com/aidilfitra08/dil-ui-showcase](https://github.com/aidilfitra08/dil-ui-showcase)

## Current Baseline (`v1.0.0`)

- **Package & Distribution:** ESM, CommonJS, TypeScript declarations, component-scoped stylesheet (`dil-ui/styles.css` via `:where(.dil-ui-scope)` and private CSS properties), and AI-readable API summary (`llms.txt`, exported as `dil-ui/llms.txt`).
- **Built-in Theme Presets (`themeRegistry`):** `editorial`, `neobrutalism`, `glassmorphism`, and `retroterminal` in `light`, `dark`, and `system` modes, with `data-dil-theme` / `data-dil-mode` attributes and nested `<ThemeScope>`.
- **Accessibility & Contrast:** Automated Vitest contrast checks enforce ≥ 4.5:1 WCAG AA ratios across all built-in presets for filled foreground tokens (`--dil-color-*-foreground`), surface-safe text accents (`--dil-color-*-text`), and `Badge` variants (`primary`, `secondary`, `outline`, `success`, `warning`, `danger`).
- **Verified Frameworks:** Validated across Next.js App Router (SSR + `"use client"` boundaries) and Astro 5 (`@astrojs/react` SSR + `client:load`/`client:visible` islands + host CSS isolation).

## Maintainer Checklist for New Components & Presets

1. Keep every component generic and framework-agnostic (React 19 only; no Next.js or host-app coupling).
2. Consume `--dil-*` tokens directly — never hardcode theme palettes inside components.
3. Add Vitest unit tests (including keyboard interaction, ARIA roles, and ≥ 4.5:1 contrast for new tokens/presets).
4. Document new exports and props in `llms.txt` and `README.md` (`scripts/check-package.mjs` enforces `llms.txt` coverage during `npm run prepack`).
5. Verify with `npm run lint`, `npm test`, `npm run prepack`, and `npm run build:showcase`, then test against `dil-ui-showcase` before publishing.

## Future Library Backlog (`v1.x`)

- **Reusable Safe Rich-Text / Formatted-Text Input (optional):** Evaluate a generic, zero-HTML formatted-text input & renderer once consumer requirements solidify.
- **Additional Built-in Presets:** Consider adding further domain-neutral presets (all must pass automated ≥ 4.5:1 contrast tests in light & dark).
- **Decorative Surface Helpers:** Explore reduced-motion-safe retro/editorial page surface primitives beyond `PatternBackground`.
- ~~**Showcase API Explorer (`dil-ui-showcase`):**~~ *(Completed on `dil-ui-showcase` branch `feat/component-api-docs` `f7c48ec` / `91c5f04`)* — Added `/components` searchable directory and 20 `/components/[slug]` static API reference pages with interactive prop controls, live copyable TSX snippets, typed `Table` prop references, and persisted theme switching.
