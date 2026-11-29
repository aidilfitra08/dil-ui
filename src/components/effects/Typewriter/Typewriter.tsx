import { forwardRef, type CSSProperties } from "react";

import type { TypewriterProps } from "./Typewriter.types";
import { cn } from "../../../lib/utils";
import "./Typewriter.css";

export const Typewriter = forwardRef<HTMLSpanElement, TypewriterProps>(
  ({ className, duration = 2, style, text, ...props }, ref) => {
    const steps = Math.max(1, text.length);
    return (
      <span
        ref={ref}
        className={cn("dil-typewriter", "text-(--dil-color-text)", className)}
        style={
          {
            width: `${text.length}ch`,
            "--dil-typewriter-duration": `${duration}s`,
            "--dil-typewriter-steps": steps,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {text}
      </span>
    );
  },
);

Typewriter.displayName = "Typewriter";
