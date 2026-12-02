import { editorialTheme } from "./editorial";
import { glassmorphismTheme } from "./glassmorphism";
import { neoBrutalismTheme } from "./neobrutalism";
import { retroTerminalTheme } from "./retroterminal";

export {
  editorialTheme,
  glassmorphismTheme,
  neoBrutalismTheme,
  retroTerminalTheme,
};

export const themeRegistry = {
  editorial: editorialTheme,
  glassmorphism: glassmorphismTheme,
  neobrutalism: neoBrutalismTheme,
  retroterminal: retroTerminalTheme,
};

export type ThemeName = keyof typeof themeRegistry;
