import type {
  BrandPalette,
  ThemeName,
  ThemeOverrides,
} from "./business-schema";

export type ThemeStyle = Record<`--site-${string}`, string>;

export const themes: Record<ThemeName, ThemeStyle> = {
  heritage: {
    "--site-paper": "#f8f2e8",
    "--site-surface": "#fffaf2",
    "--site-ink": "#211c17",
    "--site-muted": "#6e6258",
    "--site-accent": "#9f2f24",
    "--site-accent-strong": "#762018",
    "--site-accent-contrast": "#fffaf3",
    "--site-border": "rgb(33 28 23 / 16%)",
    "--site-display-font": 'Georgia, "Times New Roman", serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "0px",
    "--site-section-space": "6rem",
  },
  warm: {
    "--site-paper": "#fbf3e7",
    "--site-surface": "#fffaf3",
    "--site-ink": "#35251d",
    "--site-muted": "#7b685c",
    "--site-accent": "#b85f36",
    "--site-accent-strong": "#8e4325",
    "--site-accent-contrast": "#fffaf5",
    "--site-border": "rgb(53 37 29 / 15%)",
    "--site-display-font": 'Georgia, "Times New Roman", serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "10px",
    "--site-section-space": "5.75rem",
  },
  modern: {
    "--site-paper": "#f3f4f2",
    "--site-surface": "#ffffff",
    "--site-ink": "#17201e",
    "--site-muted": "#68716e",
    "--site-accent": "#23665b",
    "--site-accent-strong": "#174b43",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(23 32 30 / 15%)",
    "--site-display-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "6px",
    "--site-section-space": "5.5rem",
  },
  bold: {
    "--site-paper": "#f1eee8",
    "--site-surface": "#faf8f3",
    "--site-ink": "#1d1b18",
    "--site-muted": "#69635c",
    "--site-accent": "#c6472d",
    "--site-accent-strong": "#94331f",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(29 27 24 / 20%)",
    "--site-display-font": 'Impact, "Arial Narrow", sans-serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "2px",
    "--site-section-space": "5.5rem",
  },
  industrial: {
    "--site-paper": "#eef0ed",
    "--site-surface": "#f9faf8",
    "--site-ink": "#17201d",
    "--site-muted": "#5b6661",
    "--site-accent": "#d65b2f",
    "--site-accent-strong": "#a83e1c",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(23 32 29 / 24%)",
    "--site-display-font": '"Arial Narrow", Arial, sans-serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "2px",
    "--site-section-space": "5.25rem",
  },
  precision: {
    "--site-paper": "#f4f7f8",
    "--site-surface": "#ffffff",
    "--site-ink": "#122331",
    "--site-muted": "#63717b",
    "--site-accent": "#12677a",
    "--site-accent-strong": "#0b4b5b",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(18 35 49 / 15%)",
    "--site-display-font": 'Georgia, "Times New Roman", serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "4px",
    "--site-section-space": "5rem",
  },
  luxury: {
    "--site-paper": "#f8f4f2",
    "--site-surface": "#fffdfc",
    "--site-ink": "#2b2027",
    "--site-muted": "#796b73",
    "--site-accent": "#8f576f",
    "--site-accent-strong": "#6d3d52",
    "--site-accent-contrast": "#fffafb",
    "--site-border": "rgb(43 32 39 / 14%)",
    "--site-display-font": 'Georgia, "Times New Roman", serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "18px",
    "--site-section-space": "6.25rem",
  },
  editorial: {
    "--site-paper": "#f6f1e8",
    "--site-surface": "#fffdf8",
    "--site-ink": "#211e1a",
    "--site-muted": "#6f675d",
    "--site-accent": "#365548",
    "--site-accent-strong": "#233d33",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(33 30 26 / 18%)",
    "--site-display-font": 'Georgia, "Times New Roman", serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "0px",
    "--site-section-space": "6rem",
  },
  friendly: {
    "--site-paper": "#f5f6ef",
    "--site-surface": "#ffffff",
    "--site-ink": "#1f3029",
    "--site-muted": "#66746e",
    "--site-accent": "#3d7b5e",
    "--site-accent-strong": "#2b5b44",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(31 48 41 / 15%)",
    "--site-display-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "14px",
    "--site-section-space": "5.5rem",
  },
  minimal: {
    "--site-paper": "#f7f7f4",
    "--site-surface": "#ffffff",
    "--site-ink": "#181918",
    "--site-muted": "#666966",
    "--site-accent": "#323a35",
    "--site-accent-strong": "#171b18",
    "--site-accent-contrast": "#ffffff",
    "--site-border": "rgb(24 25 24 / 14%)",
    "--site-display-font": 'Georgia, "Times New Roman", serif',
    "--site-body-font": 'Arial, "Helvetica Neue", sans-serif',
    "--site-radius": "0px",
    "--site-section-space": "5rem",
  },
};

function contrastColor(hex: string): "#000000" | "#ffffff" {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance =
    channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  const whiteContrast = 1.05 / (luminance + 0.05);
  const blackContrast = (luminance + 0.05) / 0.05;
  return whiteContrast >= blackContrast ? "#ffffff" : "#000000";
}

export function getThemeStyle(
  theme: ThemeName,
  overrides?: ThemeOverrides,
  palette?: BrandPalette,
): ThemeStyle {
  const paletteStyle: ThemeStyle | undefined = palette
    ? {
        "--site-paper": `color-mix(in srgb, ${palette.surface} 95%, ${palette.text})`,
        "--site-surface": palette.surface,
        "--site-ink": palette.text,
        "--site-accent": palette.primary,
        "--site-accent-strong": `color-mix(in srgb, ${palette.primary} 84%, ${palette.text})`,
        "--site-accent-contrast": contrastColor(palette.primary),
        "--site-border": `color-mix(in srgb, ${palette.text} 16%, transparent)`,
        "--site-brand-secondary": palette.secondary,
        "--site-brand-accent": palette.accent,
      }
    : undefined;
  return { ...themes[theme], ...paletteStyle, ...overrides };
}
