import { describe, expect, it } from "vitest";

import {
  editorialTheme,
  glassmorphismTheme,
  minimalTheme,
  neoBrutalismTheme,
  nordicTheme,
  retroTerminalTheme,
  themeRegistry,
} from "./index";

describe("built-in theme presets", () => {
  it("registers all six built-in presets in themeRegistry", () => {
    expect(Object.keys(themeRegistry).sort()).toEqual([
      "editorial",
      "glassmorphism",
      "minimal",
      "neobrutalism",
      "nordic",
      "retroterminal",
    ]);
    expect(themeRegistry.editorial).toBe(editorialTheme);
    expect(themeRegistry.minimal).toBe(minimalTheme);
    expect(themeRegistry.nordic).toBe(nordicTheme);
    expect(themeRegistry.neobrutalism).toBe(neoBrutalismTheme);
    expect(themeRegistry.glassmorphism).toBe(glassmorphismTheme);
    expect(themeRegistry.retroterminal).toBe(retroTerminalTheme);
  });
});
