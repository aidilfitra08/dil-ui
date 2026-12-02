import type { ReactNode } from "react";

import type { Theme } from "../types/theme";
import type { ThemeName } from "../presets";
import { ThemeProvider } from "./ThemeProvider";

export interface ThemeScopeProps {
  children: ReactNode;
  theme: ThemeName | Theme;
  mode?: "light" | "dark";
  className?: string;
}

export function ThemeScope({
  children,
  theme,
  mode = "light",
  className,
}: ThemeScopeProps) {
  return (
    <ThemeProvider theme={theme} mode={mode} className={className}>
      {children}
    </ThemeProvider>
  );
}
