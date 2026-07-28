import type { ThemeName, ThemeOverrides } from "./restaurant-schema";

type ThemeStyle = Record<`--restaurant-${string}`, string>;

export const themes: Record<ThemeName, ThemeStyle> = {
  heritage: {
    "--restaurant-paper": "#f8f2e8",
    "--restaurant-surface": "#fffaf2",
    "--restaurant-ink": "#211c17",
    "--restaurant-muted": "#6e6258",
    "--restaurant-accent": "#9f2f24",
    "--restaurant-accent-strong": "#762018",
    "--restaurant-accent-contrast": "#fffaf3",
    "--restaurant-border": "rgb(33 28 23 / 16%)",
    "--restaurant-display-font": 'Georgia, "Times New Roman", serif',
  },
  modern: {
    "--restaurant-paper": "#f3f4f2",
    "--restaurant-surface": "#ffffff",
    "--restaurant-ink": "#17201e",
    "--restaurant-muted": "#68716e",
    "--restaurant-accent": "#23665b",
    "--restaurant-accent-strong": "#174b43",
    "--restaurant-accent-contrast": "#ffffff",
    "--restaurant-border": "rgb(23 32 30 / 15%)",
    "--restaurant-display-font": 'Arial, "Helvetica Neue", sans-serif',
  },
  warm: {
    "--restaurant-paper": "#fbf3e7",
    "--restaurant-surface": "#fffaf3",
    "--restaurant-ink": "#35251d",
    "--restaurant-muted": "#7b685c",
    "--restaurant-accent": "#b85f36",
    "--restaurant-accent-strong": "#8e4325",
    "--restaurant-accent-contrast": "#fffaf5",
    "--restaurant-border": "rgb(53 37 29 / 15%)",
    "--restaurant-display-font": 'Georgia, "Times New Roman", serif',
  },
  bold: {
    "--restaurant-paper": "#f1eee8",
    "--restaurant-surface": "#faf8f3",
    "--restaurant-ink": "#1d1b18",
    "--restaurant-muted": "#69635c",
    "--restaurant-accent": "#c6472d",
    "--restaurant-accent-strong": "#94331f",
    "--restaurant-accent-contrast": "#ffffff",
    "--restaurant-border": "rgb(29 27 24 / 18%)",
    "--restaurant-display-font": 'Impact, "Arial Narrow", sans-serif',
  },
  minimal: {
    "--restaurant-paper": "#f7f7f4",
    "--restaurant-surface": "#ffffff",
    "--restaurant-ink": "#181918",
    "--restaurant-muted": "#666966",
    "--restaurant-accent": "#323a35",
    "--restaurant-accent-strong": "#171b18",
    "--restaurant-accent-contrast": "#ffffff",
    "--restaurant-border": "rgb(24 25 24 / 14%)",
    "--restaurant-display-font": 'Georgia, "Times New Roman", serif',
  },
};

export function getThemeStyle(
  theme: ThemeName,
  overrides?: ThemeOverrides,
): ThemeStyle {
  return { ...themes[theme], ...overrides };
}
