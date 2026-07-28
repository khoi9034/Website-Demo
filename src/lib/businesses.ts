import { businessConfigs } from "@/generated/business-registry";
import { businessSchema, type BusinessConfig } from "./business-schema";

export const allBusinesses = (businessConfigs as readonly unknown[]).map(
  (config) => businessSchema.parse(config),
) satisfies readonly BusinessConfig[];

const allBySlug = new Map<string, BusinessConfig>();

for (const business of allBusinesses) {
  if (allBySlug.has(business.slug)) {
    throw new Error(`Duplicate business slug: ${business.slug}`);
  }
  allBySlug.set(business.slug, business);
}

export const businesses = allBusinesses.filter(
  (business) => business.enabled,
);

export const listedBusinesses = businesses.filter(
  (business) => business.studioVisibility === "listed",
);

const enabledBySlug = new Map(
  businesses.map((business) => [business.slug, business]),
);

export function getBusiness(slug: string): BusinessConfig | undefined {
  return enabledBySlug.get(slug);
}

export function getBusinessSlugs(): string[] {
  return businesses.map(({ slug }) => slug);
}

export function getListedBusinesses(): readonly BusinessConfig[] {
  return listedBusinesses;
}

export function getBusinessPaths(slug: string): {
  config: string;
  images: string;
} {
  return {
    config: `src/content/businesses/${slug}.ts`,
    images: `public/businesses/${slug}`,
  };
}
