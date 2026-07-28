import type { LayoutPresetName } from "@/lib/business-schema";

export type LayoutPreset = {
  hero: "full-bleed" | "split" | "portfolio" | "storefront" | "restrained";
  contentWidth: "wide" | "standard" | "narrow";
  gallery: "editorial" | "grid" | "rail" | "showcase";
  cards: "lined" | "solid" | "minimal";
  cta: "inline" | "panel" | "band";
  stickyDesktopNavigation: boolean;
};

export const layoutPresets = {
  hospitality: {
    hero: "full-bleed",
    contentWidth: "wide",
    gallery: "editorial",
    cards: "lined",
    cta: "band",
    stickyDesktopNavigation: true,
  },
  "service-led": {
    hero: "split",
    contentWidth: "wide",
    gallery: "grid",
    cards: "solid",
    cta: "panel",
    stickyDesktopNavigation: true,
  },
  "portfolio-led": {
    hero: "portfolio",
    contentWidth: "wide",
    gallery: "showcase",
    cards: "minimal",
    cta: "band",
    stickyDesktopNavigation: true,
  },
  storefront: {
    hero: "storefront",
    contentWidth: "wide",
    gallery: "rail",
    cards: "lined",
    cta: "panel",
    stickyDesktopNavigation: true,
  },
  professional: {
    hero: "restrained",
    contentWidth: "narrow",
    gallery: "grid",
    cards: "minimal",
    cta: "panel",
    stickyDesktopNavigation: true,
  },
  "program-led": {
    hero: "split",
    contentWidth: "wide",
    gallery: "rail",
    cards: "solid",
    cta: "band",
    stickyDesktopNavigation: true,
  },
} as const satisfies Record<LayoutPresetName, LayoutPreset>;

export function getLayoutPreset(layoutPreset: LayoutPresetName) {
  return layoutPresets[layoutPreset];
}
