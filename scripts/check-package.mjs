import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import {
  Alert,
  Button,
  ChartContainer,
  MediaCarousel,
  RichText,
  RichTextEditor,
  SurfaceOverlay,
  ThemeProvider,
  minimalTheme,
  nordicTheme,
  sanitizeSafeUrl,
  validateRichText,
} from "dil-ui";
import * as richTextSubpathEsm from "dil-ui/rich-text";

const require = createRequire(import.meta.url);
const commonJS = require("dil-ui");
const richTextSubpathCjs = require("dil-ui/rich-text");

for (const [name, esmExport] of Object.entries({
  Alert,
  Button,
  ChartContainer,
  MediaCarousel,
  RichText,
  RichTextEditor,
  SurfaceOverlay,
  ThemeProvider,
  minimalTheme,
  nordicTheme,
  sanitizeSafeUrl,
  validateRichText,
})) {
  assert.ok(esmExport, `Missing ESM export: ${name}`);
  assert.ok(commonJS[name], `Missing CommonJS export: ${name}`);
}

for (const fnName of [
  "sanitizeSafeUrl",
  "parseRichTextInline",
  "parseRichTextBlocks",
  "extractRichTextLinks",
  "validateRichText",
  "stripRichTextSyntax",
]) {
  assert.equal(typeof richTextSubpathEsm[fnName], "function", `Missing ESM dil-ui/rich-text export: ${fnName}`);
  assert.equal(typeof richTextSubpathCjs[fnName], "function", `Missing CJS dil-ui/rich-text export: ${fnName}`);
}

const richTextBundle = readFileSync(new URL("../dist/rich-text.js", import.meta.url), "utf8");
assert.doesNotMatch(richTextBundle, /\bcreateContext\b|from\s*["']react["']/, "dil-ui/rich-text must remain zero-React server-safe");
assert.ok(statSync(new URL("../dist/rich-text.d.ts", import.meta.url)).isFile());

const styles = readFileSync(require.resolve("dil-ui/styles.css"), "utf8");
assert.match(styles, /:where\(\.dil-ui-scope,/);
assert.doesNotMatch(styles, /--tw-/, "Package CSS must use private Tailwind properties");

assert.ok(statSync(new URL("../dist/index.d.ts", import.meta.url)).isFile());

const llmsDoc = readFileSync(new URL("../llms.txt", import.meta.url), "utf8");
for (const symbol of [
  "ThemeProvider",
  "ThemeScope",
  "themeRegistry",
  "useTheme",
  "Alert",
  "Badge",
  "Button",
  "IconButton",
  "Card",
  "MediaCarousel",
  "RichText",
  "RichTextEditor",
  "SurfaceOverlay",
  "dil-ui/rich-text",
  "sanitizeSafeUrl",
  "validateRichText",
  "Dialog",
  "Popover",
  "Tooltip",
  "Accordion",
  "Terminal",
  "Typewriter",
  "NeoNavbar",
  "editorial",
  "minimal",
  "nordic",
  "neobrutalism",
  "glassmorphism",
  "retroterminal",
]) {
  assert.ok(llmsDoc.includes(symbol), `llms.txt must document ${symbol}`);
}
console.log("Verified dil-ui ESM, CommonJS, CSS, declarations, and llms.txt.");
