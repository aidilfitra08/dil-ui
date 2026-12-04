# Changelog

## 1.2.0

Additive minor release introducing two new WCAG AA built-in theme presets, a reduced-motion-safe decorative surface primitive, a server-safe rich-text subpath export, and an `Avatar` typography sizing fix.

- **Two new built-in theme presets (`minimal`, `nordic`):**
  - Add `minimalTheme` (`minimal`) — crisp monochrome SaaS / developer-tooling palette with hairline borders and high-contrast charcoal/white ink.
  - Add `nordicTheme` (`nordic`) — calm Scandinavian forest & stone palette with spruce primary, warm clay secondary, and gentle rounded geometry.
  - Both presets pass automated ≥ 4.5:1 WCAG AA contrast tests across every filled foreground and surface-safe `--dil-color-*-text` token in light and dark modes (6 built-in presets total).
- **Decorative surface primitive (`SurfaceOverlay`):** Add a non-interactive, reduced-motion-safe `SurfaceOverlay` component (`variant`: `"scanlines" | "corners" | "vignette"`, customizable `tone`, `opacity`, `cornerSize`, `cornerThickness`, `cornerInset`, `animated`) consuming `--dil-*` tokens directly.
- **Zero-React server-safe subpath (`dil-ui/rich-text`):** Emit `dist/rich-text.{js,cjs,d.ts}` with zero React imports so Next.js Server Components and Route Handlers can import `sanitizeSafeUrl`, `parseRichTextInline`, `parseRichTextBlocks`, `extractRichTextLinks`, `validateRichText`, and `stripRichTextSyntax` without touching `React.createContext`. Verified automatically in `scripts/check-package.mjs`.
- **`Avatar` Tailwind v4 sizing fix:** Update `Avatar` fallback font classes from `text-[var(--dil-font-*)]` to `text-(length:--dil-font-*)` so initials scale accurately across `xs`–`2xl`.

## 1.1.0

Additive minor release introducing zero-HTML safe formatted-text primitives and hardening all eight `data-entry` picker components.

- **Safe formatted-text suite (`RichText`, `RichTextEditor`, & utilities):**
  - Export pure, zero-HTML parser, URL allowlist sanitizer, validator, and plain-text stripper utilities (`DEFAULT_ALLOWED_PROTOCOLS`, `sanitizeSafeUrl`, `parseRichTextInline`, `parseRichTextBlocks`, `extractRichTextLinks`, `validateRichText`, `stripRichTextSyntax`).
  - Add `<RichText />` (`data-display`), a hook-free SSR-safe React AST renderer supporting `**bold**`, `*italic*`, `` `code` ``, allowlisted `[label](url)` links, paragraphs, and bullet/ordered lists styled strictly with `--dil-*` tokens.
  - Add `<RichTextEditor />` (`forms`), an accessible controlled/uncontrolled editor with inline SVG toolbar icons (zero external dependencies), keyboard shortcuts (`Ctrl/Cmd+B/I/E/K`), Write/Preview toggle, optional `allowLists` and `maxLength` counter, and real-time unsafe-URL `Alert` warnings.
- **Data-entry picker hardening & accessibility (`Combobox`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `MonthPicker`, `TimePicker`, `TimeRangePicker`):**
  - Fix local-date serialization in `CalendarPanel` and `DateRangePicker` (replacing UTC `toISOString()` off-by-one shifts) and expand the calendar grid from 35 to 42 days so 6-week months render completely.
  - Upgrade `Combobox` with `role="combobox"`, `aria-autocomplete="list"`, `aria-controls`, `ArrowDown`/`ArrowUp`/`Enter`/`Escape` keyboard navigation, and `onChange` emission on option selection.
  - Ensure `DateTimePicker` always emits valid `YYYY-MM-DDTHH:mm` values regardless of whether date or time is chosen first, prevent React controlled/uncontrolled warnings across date/month/time pickers, fix Tailwind v4 `text-(length:--dil-font-md)` typography sizing, use surface-safe `--dil-color-muted-text` placeholders, and restore visible keyboard focus rings across all triggers.

## 1.0.0

First 1.0 release, building on the components, accessibility improvements, and four built-in theme presets available in 0.3.0.

- **AI-readable package reference:** Ship `llms.txt` in the npm package and expose it as `dil-ui/llms.txt`, with setup guidance and a concise reference for components, props, presets, and `--dil-*` tokens. Document its use with AI coding agents in the README.
- **Theme wrapper customization:** Add optional `className` support to `ThemeProvider` and `ThemeScope`, forwarding classes to the theme wrapper for consumer layout and styling, with regression tests.
- **NeoNavbar drawer layout fix:** Fully hide the closed mobile drawer instead of translating it off-screen, removing it from layout while preserving the open drawer behavior and accessibility state, with regression assertions.
- **Package reference checks:** Extend prepack validation to check that `llms.txt` documents key components, theme APIs, and all four built-in presets alongside the existing distribution entry-point checks.

## 0.3.0

- **Semantic `Badge` status variants:** Add `success`, `warning`, and `danger` variants consuming `--dil-color-{tone}` and `--dil-color-{tone}-foreground` tokens, with automated WCAG AA (>= 4.5:1) contrast tests across all built-in presets in light and dark modes.
- **Neutral `editorial` built-in preset:** Add the Swiss/editorial `editorial` theme (`editorialTheme`) alongside `neobrutalism`, `glassmorphism`, and `retroterminal`, complete with warm alabaster/charcoal surfaces, hairline borders, serif headings, and WCAG AA token pairs.
- **Accessible `MediaCarousel` primitive:** Add a keyboard- and touch-accessible `MediaCarousel` component (`ArrowLeft`/`ArrowRight`/`Home`/`End`, `loop`, uncontrolled/controlled index, optional counter & captions, polite live announcer, and custom `renderSlide` support), and export `ChevronRight` cleanly.

## 0.2.0

First production-verified 0.2 release combining all `0.2.0-rc.1` and `0.2.0-rc.2` improvements:

- **Packaged distribution & style isolation:** Ship ESM, CommonJS, TypeScript declarations, and an explicit `dil-ui/styles.css` entry with component-scoped CSS and private Tailwind properties.
- **SSR & multi-theme token system:** Render full theme tokens in server HTML across `neobrutalism`, `glassmorphism`, and `retroterminal` in `light`, `dark`, and `system` modes, with resolved `data-dil-theme="<name>"` and `data-dil-mode="light|dark"` attributes on `ThemeProvider` and `ThemedPortal`.
- **WCAG AA contrast & extended tokens:** Emit surface-safe `--dil-color-*-text` (>= 4.5:1 verified on background and composited surface), `--dil-color-*-foreground`, `--dil-color-surface-subtle`, `--dil-font-heading`, `--dil-font-mono`, `--dil-effect-backdrop-blur` (consumed by `Card`), and `--dil-effect-page-background`, with deterministic fallbacks for custom themes.
- **Components & accessibility:** Add accessible inline `Alert` (`info`, `success`, `warning`, `danger` with automatic `status`/`alert` roles), fix `Typewriter` intrinsic `ch` width interpolation, add `followOutput` to `Terminal`, harden `NeoNavbar` mobile disclosure/focus/anchoring, enforce `FileInput` limits, and preserve theme scope across `Dialog`, `Popover`, and `Tooltip` portals.
- **Production verification:** Verified in CI and live production Next.js 16.4.6 + React 19.3.0 consumer (`www.aidildev.space`).

## 0.2.0-rc.2

- Emit WCAG AA (>= 4.5:1) surface-safe text accent tokens (`--dil-color-*-text`) and `--dil-color-surface-subtle` across all three built-in presets in light and dark modes, with deterministic fallbacks for custom themes.
- Add multi-role typography tokens (`--dil-font-heading`, `--dil-font-mono`) and extended effect tokens (`--dil-effect-backdrop-blur`, `--dil-effect-page-background`) with frosted backdrop support on `Card`.
- Expose resolved `data-dil-theme="<name>"` and `data-dil-mode="light|dark"` attributes on `ThemeProvider` and `ThemedPortal` wrappers.
- Add accessible inline `Alert` (`info`, `success`, `warning`, `danger`) with automatic `status`/`alert` ARIA roles and theme-safe contrast tokens.
- Fix `Typewriter` intrinsic `ch` width interpolation (`width: ${text.length}ch`, `max-width: 100%`) so consumers no longer need manual inline width workarounds.

## 0.2.0-rc.1

- Package ESM, CommonJS, TypeScript declarations and an explicit stylesheet entry. Scope library CSS to component markup and give Tailwind properties private names.
- Render theme tokens during server rendering. Keep the nearest theme on nested scopes and overlays, including custom portal targets.
- Improve action and form focus indicators, filled action contrast and reduced-motion behavior across the three built-in presets.
- Add opt-in output following to Terminal and improve NeoNavbar's mobile disclosure, keyboard focus and section anchor behavior.
- Enforce FileInput file limits for selection and drag-and-drop and associate help and error messages with the input.
- Add a standalone showcase and verify 16 portfolio UI patterns in a packed Next.js consumer.

Apps that depended on the previous global Tailwind reset should supply their own page reset. FileInput now enforces its `maxFiles` prop and limits single-file inputs to one file for drops.
