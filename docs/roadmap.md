# dil-ui Roadmap & Maintainer Notes

`dil-ui` is a standalone, multi-theme React 19 component library. This repository is the single source of truth for library components, theme presets, accessibility contracts, and releases.

## Current Baseline (`v1.0.0`)

- **Package & Distribution:** ESM, CommonJS, TypeScript declarations, component-scoped stylesheet (`dil-ui/styles.css` via `:where(.dil-ui-scope)` and private CSS properties), and AI-readable API summary (`llms.txt`, exported as `dil-ui/llms.txt`).
- **Built-in Theme Presets (`themeRegistry`):** `editorial`, `neobrutalism`, `glassmorphism`, and `retroterminal` in `light`, `dark`, and `system` modes, with `data-dil-theme` / `data-dil-mode` attributes and nested `<ThemeScope>`.
- **Accessibility & Contrast:** Automated Vitest contrast checks enforce ≥ 4.5:1 WCAG AA ratios across all built-in presets for filled foreground tokens (`--dil-color-*-foreground`), surface-safe text accents (`--dil-color-*-text`), and `Badge` variants (`primary`, `secondary`, `outline`, `success`, `warning`, `danger`).
- **Verified Consumers:** Validated across both Next.js App Router (SSR + `"use client"` boundaries) and Astro 5 (`@astrojs/react` SSR + `client:load`/`client:visible` islands + host CSS isolation).

## Companion Showcase (`dil-ui-showcase`)

The standalone **Astro 5 + React 19** documentation and interactive showcase app (`dil-ui-showcase`) consumes published `dil-ui` directly from npm and serves:
- Live preset & color-mode switcher across all 4 built-in themes
- Interactive component demos (`Button`, `Badge`, `Alert`, `MediaCarousel`, `Accordion`, `Timeline`, forms, portals, `Terminal`, `Typewriter`)
- `/isolation` — host CSS isolation proof outside `ThemeProvider`
- `/llms.txt` — machine-friendly component & token reference for AI coding agents

## Maintainer Checklist for New Components & Presets

1. Keep every component generic and framework-agnostic (React 19 only; no Next.js or host-app coupling).
2. Consume `--dil-*` tokens directly — never hardcode theme palettes inside components.
3. Add Vitest unit tests (including keyboard interaction, ARIA roles, and ≥ 4.5:1 contrast for new tokens/presets).
4. Document new exports and props in `llms.txt` and `README.md` (`scripts/check-package.mjs` enforces `llms.txt` coverage during `npm run prepack`).
5. Verify with `npm run lint`, `npm test`, `npm run prepack`, and `npm run build:showcase`, then test against `dil-ui-showcase` before publishing.

## Future Library Backlog

- ~~**Reusable Safe Rich-Text / Formatted-Text Suite (`v1.1.0`):**~~ Shipped `RichText`, `RichTextEditor`, and pure zero-HTML utilities (`sanitizeSafeUrl`, `parseRichTextInline`, `parseRichTextBlocks`, `extractRichTextLinks`, `validateRichText`, `stripRichTextSyntax`) alongside hardened WCAG-accessible `data-entry` pickers.
- ~~**Additional Built-in Presets & Decorative Surface Primitives (`v1.2.0`):**~~ Shipped `minimal` and `nordic` built-in WCAG AA (≥ 4.5:1) theme presets (6 presets total), reduced-motion-safe `SurfaceOverlay` (`scanlines`, `corners`, `vignette`), server-safe `dil-ui/rich-text` subpath export, and `Avatar` Tailwind v4 font sizing fix.
- **Internationalization (i18n) Locale Support (`v1.x`):** Add optional locale/label configuration hooks for `data-entry` pickers and date/month panels.
