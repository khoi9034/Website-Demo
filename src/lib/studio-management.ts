import type { BusinessConfig } from "./business-schema";

export type StudioBusiness = Readonly<
  Pick<
    BusinessConfig,
    | "slug"
    | "name"
    | "businessType"
    | "industryPreset"
    | "layoutPreset"
    | "theme"
    | "status"
    | "lastUpdated"
    | "studioVisibility"
    | "enabled"
    | "fictional"
    | "conceptPositioning"
    | "verificationStatus"
    | "nameStatus"
  > &
    Pick<BusinessConfig["brand"], "palette" | "paletteSource">
>;

export type StudioFilters = Readonly<{
  query: string;
  status: string;
  businessType: string;
  industryPreset: string;
  layoutPreset: string;
  theme: string;
  fictional: "" | "fictional" | "prospect";
  enabled: "" | "enabled" | "disabled";
}>;

export type StudioSort = "recent" | "name" | "status" | "type";
export type StudioView = "cards" | "table";
export type StudioAudience = "prospects" | "templates" | "all";

export const emptyStudioFilters: StudioFilters = {
  query: "",
  status: "",
  businessType: "",
  industryPreset: "",
  layoutPreset: "",
  theme: "",
  fictional: "",
  enabled: "",
};

export function listedStudioBusinesses(
  businesses: readonly StudioBusiness[],
): StudioBusiness[] {
  return businesses.filter(
    (business) => business.studioVisibility === "listed",
  );
}

export function studioBusinessesForAudience(
  businesses: readonly StudioBusiness[],
  audience: StudioAudience,
): StudioBusiness[] {
  const listed = listedStudioBusinesses(businesses);
  if (audience === "all") return listed;
  return listed.filter(
    ({ fictional }) => fictional === (audience === "templates"),
  );
}

export function demoRoute(slug: string): string {
  return `/demo/${encodeURIComponent(slug)}`;
}

export function normalizeStudioBaseUrl(
  value?: string | null,
): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;

  try {
    const candidate = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
      ? trimmed
      : trimmed.startsWith("//")
        ? `https:${trimmed}`
        : `https://${trimmed}`;
    const url = new URL(candidate);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return undefined;
    }
    return url.origin;
  } catch {
    return undefined;
  }
}

export function demoUrl(
  baseUrl: string | undefined,
  slug: string,
): string | undefined {
  const base = normalizeStudioBaseUrl(baseUrl);
  return base ? `${base}${demoRoute(slug)}` : undefined;
}

export function creationCommand(business: StudioBusiness): string {
  return [
    "npm run demo:new --",
    `--slug ${business.slug}`,
    `--name '${business.name.replaceAll("'", "''")}'`,
    `--type ${business.businessType}`,
    `--preset ${business.industryPreset}`,
    `--layout ${business.layoutPreset}`,
    `--theme ${business.theme}`,
  ].join(" ");
}

export function removalPreviewCommand(business: StudioBusiness): string {
  return `npm run demo:remove -- --slug ${business.slug}`;
}

export function businessReferences(business: StudioBusiness): {
  config: string;
  images: string;
} {
  return {
    config: `src/content/businesses/${business.slug}.ts`,
    images: `public/businesses/${business.slug}/`,
  };
}

export function studioCopyValues(
  business: StudioBusiness,
  currentOrigin?: string,
  productionUrl?: string,
): {
  route: string;
  currentUrl?: string;
  productionUrl?: string;
  creationCommand: string;
  removalPreviewCommand: string;
  configReference: string;
  imageReference: string;
} {
  const references = businessReferences(business);
  return {
    route: demoRoute(business.slug),
    currentUrl: business.enabled
      ? demoUrl(currentOrigin, business.slug)
      : undefined,
    productionUrl: business.enabled
      ? demoUrl(productionUrl, business.slug)
      : undefined,
    creationCommand: creationCommand(business),
    removalPreviewCommand: removalPreviewCommand(business),
    configReference: references.config,
    imageReference: references.images,
  };
}

export function filterAndSortStudioBusinesses(
  businesses: readonly StudioBusiness[],
  filters: StudioFilters,
  sort: StudioSort,
): StudioBusiness[] {
  const needle = filters.query.trim().toLocaleLowerCase();
  const filtered = listedStudioBusinesses(businesses).filter(
    (business) =>
      (!needle ||
        [business.name, business.slug].some((value) =>
          value.toLocaleLowerCase().includes(needle),
        )) &&
      (!filters.status || business.status === filters.status) &&
      (!filters.businessType ||
        business.businessType === filters.businessType) &&
      (!filters.industryPreset ||
        business.industryPreset === filters.industryPreset) &&
      (!filters.layoutPreset ||
        business.layoutPreset === filters.layoutPreset) &&
      (!filters.theme || business.theme === filters.theme) &&
      (!filters.fictional ||
        business.fictional === (filters.fictional === "fictional")) &&
      (!filters.enabled ||
        business.enabled === (filters.enabled === "enabled")),
  );

  return filtered.sort((left, right) => {
    const byName = left.name.localeCompare(right.name);
    if (sort === "name") return byName;
    if (sort === "status")
      return left.status.localeCompare(right.status) || byName;
    if (sort === "type")
      return left.businessType.localeCompare(right.businessType) || byName;
    return right.lastUpdated.localeCompare(left.lastUpdated) || byName;
  });
}

export function studioSummary(businesses: readonly StudioBusiness[]) {
  const listed = listedStudioBusinesses(businesses);
  const count = (status: string) =>
    listed.filter((business) => business.status === status).length;
  const byPreset = [...new Set(listed.map(({ industryPreset }) => industryPreset))]
    .sort()
    .map(
      (preset) =>
        [
          preset,
          listed.filter((business) => business.industryPreset === preset)
            .length,
        ] as const,
    );

  return {
    total: listed.length,
    enabled: listed.filter((business) => business.enabled).length,
    draft: count("draft"),
    ready: count("ready"),
    contacted: count("contacted"),
    interested: count("interested"),
    converted: count("converted"),
    rejectedOrArchived: count("rejected") + count("archived"),
    byPreset,
  };
}
