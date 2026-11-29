import { forwardRef } from "react";

import { cn } from "../../../lib/utils";
import type { AlertProps, AlertVariant } from "./Alert.types";

const variantBorderClasses: Record<AlertVariant, string> = {
  info: "border-l-[var(--dil-color-info)]",
  success: "border-l-[var(--dil-color-success)]",
  warning: "border-l-[var(--dil-color-warning)]",
  danger: "border-l-[var(--dil-color-danger)]",
};

const variantAccentClasses: Record<AlertVariant, string> = {
  info: "text-[var(--dil-color-info-text)]",
  success: "text-[var(--dil-color-success-text)]",
  warning: "text-[var(--dil-color-warning-text)]",
  danger: "text-[var(--dil-color-danger-text)]",
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ variant = "info", title, icon, role, className, children, ...props }, ref) => {
    const resolvedRole =
      role ?? (variant === "danger" || variant === "warning" ? "alert" : "status");

    return (
      <div
        ref={ref}
        role={resolvedRole}
        className={cn(
          "dil-ui-scope flex items-start gap-3 rounded-[var(--dil-radius-md)] border border-[var(--dil-color-border)] border-l-4 bg-[var(--dil-color-surface-subtle)] px-4 py-3 text-sm text-[var(--dil-color-text)]",
          variantBorderClasses[variant],
          className,
        )}
        {...props}
      >
        {icon ? (
          <span
            aria-hidden="true"
            className={cn("mt-0.5 shrink-0", variantAccentClasses[variant])}
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1 space-y-1">
          {title ? (
            <p className={cn("font-bold leading-snug", variantAccentClasses[variant])}>
              {title}
            </p>
          ) : null}
          <div className="leading-relaxed">{children}</div>
        </div>
      </div>
    );
  },
);

Alert.displayName = "Alert";
