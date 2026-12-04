import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "vite";

const root = resolve(import.meta.dirname, "..");
const entry = resolve(root, "src/lib/richText.ts");

await build({
  configFile: false,
  logLevel: "warn",
  build: {
    emptyOutDir: false,
    outDir: resolve(root, "dist"),
    lib: {
      entry,
      formats: ["es", "cjs"],
      fileName: (format) => (format === "es" ? "rich-text.js" : "rich-text.cjs"),
    },
  },
});

writeFileSync(
  resolve(root, "dist/rich-text.d.ts"),
  'export * from "./lib/richText";\n',
  "utf8",
);

console.log("Built zero-React subpath dist/rich-text.{js,cjs,d.ts}.");
