import type { HTMLAttributes, ReactNode } from "react";

export type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Semantic tone controlling border and text accent tokens. */
  variant?: AlertVariant;
  /** Optional bold heading displayed above or inline with the message. */
  title?: ReactNode;
  /** Optional leading icon element. */
  icon?: ReactNode;
}
