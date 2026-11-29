import { describe, expect, it } from "vitest";

import { themeRegistry } from "../presets";
import { getThemeStyles } from "./getThemeStyles";

const filled = ["primary", "secondary", "success", "warning", "danger", "info", "muted"] as const;
const modes = ["light", "dark"] as const;

function parseColor(color: string): [number, number, number, number] {
  const trimmed = color.trim();
  if (/^#[\da-f]{6}$/i.test(trimmed)) {
    return [
      parseInt(trimmed.slice(1, 3), 16),
      parseInt(trimmed.slice(3, 5), 16),
      parseInt(trimmed.slice(5, 7), 16),
      1,
    ];
  }
  const rgbaMatch = trimmed.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i,
  );
  if (rgbaMatch) {
    return [
      Number(rgbaMatch[1]),
      Number(rgbaMatch[2]),
      Number(rgbaMatch[3]),
      rgbaMatch[4] === undefined ? 1 : Number(rgbaMatch[4]),
    ];
  }
  throw new Error(`Unsupported color format in contrast test: ${color}`);
}

function compositeOver(fgColor: string, bgColor: string): [number, number, number] {
  const [fr, fg, fb, fa] = parseColor(fgColor);
  const [br, bg, bb] = parseColor(bgColor);
  return [
    Math.round(fr * fa + br * (1 - fa)),
    Math.round(fg * fa + bg * (1 - fa)),
    Math.round(fb * fa + bb * (1 - fa)),
  ];
}

function rgbLuminance([r, g, b]: [number, number, number]) {
  const [rl, gl, bl] = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

function contrastRatio(colorA: [number, number, number], colorB: [number, number, number]) {
  const [dark, light] = [rgbLuminance(colorA), rgbLuminance(colorB)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

function luminance(hex: string) {
  expect(hex).toMatch(/^#[\da-f]{6}$/i);
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r, g, b] = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

describe("theme foreground contrast", () => {
  for (const theme of Object.values(themeRegistry)) {
    for (const mode of modes) {
      it(`${theme.name} ${mode} reaches 4.5:1 on every filled tone`, () => {
        const tokens = theme[mode];
        const style = getThemeStyles(tokens) as Record<string, string>;
        for (const tone of filled) {
          const foreground = style[`--dil-color-${tone}-foreground`] ?? tokens.colors.text;
          const [dark, light] = [luminance(foreground), luminance(tokens.colors[tone])].sort((a, b) => a - b);
          expect((light + 0.05) / (dark + 0.05), tone).toBeGreaterThanOrEqual(4.5);
        }
      });
    }
  }

  it("sets foreground variables from a legacy theme's text to prevent inheritance from an outer theme", () => {
    const tokens = { ...themeRegistry.neobrutalism.light };
    Reflect.deleteProperty(tokens, "foregrounds");
    tokens.colors = { ...tokens.colors, text: "#283646" };
    const style = getThemeStyles(tokens) as Record<string, string>;
    for (const tone of filled) expect(style[`--dil-color-${tone}-foreground`]).toBe("#283646");
  });

  it("uses explicit custom foregrounds only for the tones supplied", () => {
    const tokens = {
      ...themeRegistry.neobrutalism.light,
      colors: { ...themeRegistry.neobrutalism.light.colors, text: "#283646" },
      foregrounds: { primary: "#123456" },
    };
    const style = getThemeStyles(tokens) as Record<string, string>;
    expect(style["--dil-color-primary-foreground"]).toBe("#123456");
    expect(style["--dil-color-secondary-foreground"]).toBe("#283646");
  });
});

describe("theme text accent contrast and extended surface/typography tokens", () => {
  for (const theme of Object.values(themeRegistry)) {
    for (const mode of modes) {
      it(`${theme.name} ${mode} reaches 4.5:1 for every --dil-color-*-text on background and surface`, () => {
        const tokens = theme[mode];
        const style = getThemeStyles(tokens) as Record<string, string>;
        const bgRgb = compositeOver(tokens.colors.background, "#000000");
        const surfaceRgb = compositeOver(tokens.colors.surface, tokens.colors.background);

        for (const tone of filled) {
          const textAccent = style[`--dil-color-${tone}-text`];
          expect(textAccent, `missing --dil-color-${tone}-text`).toBeTruthy();
          const accentRgb = compositeOver(textAccent, tokens.colors.background);
          expect(contrastRatio(accentRgb, bgRgb), `${tone} on background`).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(accentRgb, surfaceRgb), `${tone} on surface`).toBeGreaterThanOrEqual(4.5);
        }

        expect(style["--dil-color-surface-subtle"]).toBeTruthy();
        expect(style["--dil-font-heading"]).toBeTruthy();
        expect(style["--dil-font-mono"]).toBeTruthy();
        expect(style["--dil-effect-backdrop-blur"]).toBeTruthy();
        expect(style["--dil-effect-page-background"]).toBeTruthy();
      });
    }
  }

  it("provides deterministic fallbacks for custom themes without extended tokens", () => {
    const tokens = {
      ...themeRegistry.neobrutalism.light,
      colors: { ...themeRegistry.neobrutalism.light.colors, text: "#283646", paper: "#F1F5F9" },
      typography: { ...themeRegistry.neobrutalism.light.typography },
      effects: { ...themeRegistry.neobrutalism.light.effects },
    };
    Reflect.deleteProperty(tokens, "textColors");
    Reflect.deleteProperty(tokens.colors, "surfaceSubtle");
    Reflect.deleteProperty(tokens.typography, "headingFontFamily");
    Reflect.deleteProperty(tokens.typography, "monoFontFamily");
    Reflect.deleteProperty(tokens.effects, "backdropBlur");
    Reflect.deleteProperty(tokens.effects, "pageBackground");

    const style = getThemeStyles(tokens) as Record<string, string>;
    for (const tone of filled) {
      expect(style[`--dil-color-${tone}-text`]).toBe("#283646");
    }
    expect(style["--dil-color-surface-subtle"]).toBe("#F1F5F9");
    expect(style["--dil-font-heading"]).toBe(tokens.typography.fontFamily);
    expect(style["--dil-font-mono"]).toContain("monospace");
    expect(style["--dil-effect-backdrop-blur"]).toBe("none");
    expect(style["--dil-effect-page-background"]).toBe("none");
  });
});
