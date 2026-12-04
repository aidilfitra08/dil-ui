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
  ThemeProvider,
  sanitizeSafeUrl,
  validateRichText,
} from "dil-ui";

const require = createRequire(import.meta.url);
const commonJS = require("dil-ui");

for (const [name, esmExport] of Object.entries({
  Alert,
  Button,
  ChartContainer,
  MediaCarousel,
  RichText,
  RichTextEditor,
  ThemeProvider,
  sanitizeSafeUrl,
  validateRichText,
})) {
  assert.ok(esmExport, `Missing ESM export: ${name}`);
  assert.ok(commonJS[name], `Missing CommonJS export: ${name}`);
}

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
  "neobrutalism",
  "glassmorphism",
  "retroterminal",
]) {
  assert.ok(llmsDoc.includes(symbol), `llms.txt must document ${symbol}`);
}
console.log("Verified dil-ui ESM, CommonJS, CSS, declarations, and llms.txt.");
