import type { CSSProperties } from "react";
import { filledTones, type ThemeTokens } from "../types/theme";

const DEFAULT_MONO_FONT =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';

export function getThemeStyles(tokens: ThemeTokens): CSSProperties {
  const style: CSSProperties & Record<`--dil-${string}`, string> = {
    "--dil-font-family": tokens.typography.fontFamily,
    "--dil-font-heading":
      tokens.typography.headingFontFamily ?? tokens.typography.fontFamily,
    "--dil-font-mono": tokens.typography.monoFontFamily ?? DEFAULT_MONO_FONT,
  };
  const groups = {
    color: tokens.colors,
    spacing: tokens.spacing,
    radius: tokens.radius,
    shadow: tokens.shadows,
    effect: tokens.effects,
    font: tokens.typography.fontSizes,
    "font-weight": tokens.typography.fontWeights,
  };

  for (const [group, values] of Object.entries(groups)) {
    for (const [name, value] of Object.entries(values)) {
      if (typeof value === "string") {
        style[`--dil-${group}-${name}`] = value;
      }
    }
  }

  style["--dil-color-surface-subtle"] =
    tokens.colors.surfaceSubtle ?? tokens.colors.paper;
  style["--dil-effect-backdrop-blur"] = tokens.effects.backdropBlur ?? "none";
  style["--dil-effect-page-background"] =
    tokens.effects.pageBackground ?? "none";

  for (const tone of filledTones) {
    style[`--dil-color-${tone}-foreground`] =
      tokens.foregrounds?.[tone] ?? tokens.colors.text;
    style[`--dil-color-${tone}-text`] =
      tokens.textColors?.[tone] ?? tokens.colors.text;
  }

  return style;
}
