import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeProvider, themeRegistry } from "../../../theme";
import { getThemeStyles } from "../../../theme/utils/getThemeStyles";
import { Badge } from "./Badge";
import type { BadgeVariant } from "./Badge.types";

const filledBadgeVariants = [
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
] as const satisfies readonly BadgeVariant[];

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

function contrastRatio(
  colorA: [number, number, number],
  colorB: [number, number, number],
) {
  const [dark, light] = [rgbLuminance(colorA), rgbLuminance(colorB)].sort(
    (a, b) => a - b,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe("Badge", () => {
  it("renders primary, secondary, outline, and semantic status variants with token classes", () => {
    render(
      <ThemeProvider theme="retroterminal" mode="light">
        <Badge variant="primary">Primary</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="outline">Outline</Badge>
        <Badge variant="success">Healthy</Badge>
        <Badge variant="warning">Degraded</Badge>
        <Badge variant="danger">Offline</Badge>
      </ThemeProvider>,
    );

    expect(screen.getByText("Primary").className).toContain("--dil-color-primary");
    expect(screen.getByText("Secondary").className).toContain("--dil-color-secondary");
    expect(screen.getByText("Outline").className).toContain("--dil-color-surface");
    expect(screen.getByText("Healthy").className).toContain("--dil-color-success");
    expect(screen.getByText("Healthy").className).toContain("--dil-color-success-foreground");
    expect(screen.getByText("Degraded").className).toContain("--dil-color-warning");
    expect(screen.getByText("Degraded").className).toContain("--dil-color-warning-foreground");
    expect(screen.getByText("Offline").className).toContain("--dil-color-danger");
    expect(screen.getByText("Offline").className).toContain("--dil-color-danger-foreground");
  });

  it("includes the editorial built-in preset in themeRegistry", () => {
    expect(themeRegistry).toHaveProperty("editorial");
    expect(themeRegistry.editorial.name).toBe("editorial");
  });

  for (const theme of Object.values(themeRegistry)) {
    for (const mode of modes) {
      it(`${theme.name} ${mode} reaches >= 4.5:1 contrast on every Badge variant`, () => {
        const tokens = theme[mode];
        const style = getThemeStyles(tokens) as Record<string, string>;

        for (const variant of filledBadgeVariants) {
          const fill = style[`--dil-color-${variant}`];
          const foreground =
            style[`--dil-color-${variant}-foreground`] ?? tokens.colors.text;
          const fillRgb = compositeOver(fill, tokens.colors.background);
          const fgRgb = compositeOver(foreground, fill);
          expect(
            contrastRatio(fgRgb, fillRgb),
            `${theme.name} ${mode} badge=${variant}`,
          ).toBeGreaterThanOrEqual(4.5);
        }

        const surfaceRgb = compositeOver(
          tokens.colors.surface,
          tokens.colors.background,
        );
        const textRgb = compositeOver(tokens.colors.text, tokens.colors.background);
        expect(
          contrastRatio(textRgb, surfaceRgb),
          `${theme.name} ${mode} badge=outline`,
        ).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
