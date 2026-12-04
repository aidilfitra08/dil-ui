import { cn } from "../../../lib/utils";
import type {
  SurfaceOverlayProps,
  SurfaceOverlayTone,
} from "./SurfaceOverlay.types";

const TONE_COLOR_VAR: Record<SurfaceOverlayTone, string> = {
  primary: "var(--dil-color-primary)",
  border: "var(--dil-color-border)",
  text: "var(--dil-color-text)",
};

/**
 * Non-interactive, reduced-motion-safe decorative surface overlay driven
 * strictly by active --dil-* theme tokens.
 */
export function SurfaceOverlay({
  variant = "scanlines",
  tone = "primary",
  opacity,
  cornerSize = 20,
  cornerThickness = 2,
  cornerInset = 12,
  animated = false,
  className,
  style,
  ...props
}: SurfaceOverlayProps) {
  if (variant === "corners") {
    const borderColor = TONE_COLOR_VAR[tone];
    const resolvedOpacity = opacity ?? 0.35;
    const armStyle = {
      width: `${cornerSize}px`,
      height: `${cornerSize}px`,
      borderColor,
    };

    return (
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0", className)}
        style={{ opacity: resolvedOpacity, ...style }}
        {...props}
      >
        <span
          data-dil-corner="top-left"
          className="absolute"
          style={{
            ...armStyle,
            top: `${cornerInset}px`,
            left: `${cornerInset}px`,
            borderTopWidth: `${cornerThickness}px`,
            borderLeftWidth: `${cornerThickness}px`,
            borderStyle: "solid",
          }}
        />
        <span
          data-dil-corner="top-right"
          className="absolute"
          style={{
            ...armStyle,
            top: `${cornerInset}px`,
            right: `${cornerInset}px`,
            borderTopWidth: `${cornerThickness}px`,
            borderRightWidth: `${cornerThickness}px`,
            borderStyle: "solid",
          }}
        />
        <span
          data-dil-corner="bottom-left"
          className="absolute"
          style={{
            ...armStyle,
            bottom: `${cornerInset}px`,
            left: `${cornerInset}px`,
            borderBottomWidth: `${cornerThickness}px`,
            borderLeftWidth: `${cornerThickness}px`,
            borderStyle: "solid",
          }}
        />
        <span
          data-dil-corner="bottom-right"
          className="absolute"
          style={{
            ...armStyle,
            bottom: `${cornerInset}px`,
            right: `${cornerInset}px`,
            borderBottomWidth: `${cornerThickness}px`,
            borderRightWidth: `${cornerThickness}px`,
            borderStyle: "solid",
          }}
        />
      </div>
    );
  }

  if (variant === "vignette") {
    const resolvedOpacity = opacity ?? 0.25;
    return (
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0", className)}
        style={{
          opacity: resolvedOpacity,
          backgroundImage:
            "radial-gradient(circle at center, transparent 58%, color-mix(in srgb, var(--dil-color-ink, var(--dil-color-text)) 70%, transparent) 100%)",
          ...style,
        }}
        {...props}
      />
    );
  }

  // Default: "scanlines"
  const resolvedOpacity = opacity ?? 0.08;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        animated && "animate-pulse motion-reduce:animate-none",
        className,
      )}
      style={{
        opacity: resolvedOpacity,
        backgroundImage:
          "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, var(--dil-color-text) 3px, var(--dil-color-text) 4px)",
        ...style,
      }}
      {...props}
    />
  );
}
