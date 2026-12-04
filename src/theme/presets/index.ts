import { editorialTheme } from "./editorial";
import { glassmorphismTheme } from "./glassmorphism";
import { minimalTheme } from "./minimal";
import { neoBrutalismTheme } from "./neobrutalism";
import { nordicTheme } from "./nordic";
import { retroTerminalTheme } from "./retroterminal";

export {
  editorialTheme,
  glassmorphismTheme,
  minimalTheme,
  neoBrutalismTheme,
  nordicTheme,
  retroTerminalTheme,
};

export const themeRegistry = {
  editorial: editorialTheme,
  minimal: minimalTheme,
  nordic: nordicTheme,
  glassmorphism: glassmorphismTheme,
  neobrutalism: neoBrutalismTheme,
  retroterminal: retroTerminalTheme,
};

export type ThemeName = keyof typeof themeRegistry;
