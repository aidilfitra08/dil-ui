import type { HTMLAttributes } from "react";

export type SurfaceOverlayVariant = "scanlines" | "corners" | "vignette";
export type SurfaceOverlayTone = "primary" | "border" | "text";

export interface SurfaceOverlayProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Decorative surface overlay style (defaults to "scanlines"). */
  variant?: SurfaceOverlayVariant;
  /** Token tone used for corner brackets (defaults to "primary"). */
  tone?: SurfaceOverlayTone;
  /** Overall layer opacity between 0 and 1. */
  opacity?: number;
  /** Pixel length of each bracket arm for variant="corners" (defaults to 20). */
  cornerSize?: number;
  /** Border thickness in pixels for variant="corners" (defaults to 2). */
  cornerThickness?: number;
  /** Distance in pixels from container edges for variant="corners" (defaults to 12). */
  cornerInset?: number;
  /** Opt-in subtle animation for variant="scanlines" (automatically disabled under prefers-reduced-motion). */
  animated?: boolean;
}
