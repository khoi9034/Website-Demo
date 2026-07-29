import assert from "node:assert/strict";
import { test } from "node:test";
import {
  demoRoute,
  demoUrl,
  emptyStudioFilters,
  filterAndSortStudioBusinesses,
  normalizeStudioBaseUrl,
  studioBusinessesForAudience,
  studioCopyValues,
  studioSummary,
  type StudioBusiness,
} from "../src/lib/studio-management";

function business(
  overrides: Partial<StudioBusiness> = {},
): StudioBusiness {
  return {
    slug: "alpha-shop",
    name: "Alpha Shop",
    businessType: "retail",
    industryPreset: "retail-local-shop",
    layoutPreset: "storefront",
    theme: "friendly",
    status: "draft",
    lastUpdated: "2026-07-20",
    studioVisibility: "listed",
    enabled: true,
    fictional: true,
    ...overrides,
  };
}

test("normalizes safe bases and builds demo routes without duplicate slashes", () => {
  assert.equal(demoRoute("lotus-table"), "/demo/lotus-table");
  assert.equal(
    normalizeStudioBaseUrl("website-demo.example.com/"),
    "https://website-demo.example.com",
  );
  assert.equal(
    demoUrl("https://website-demo.example.com///", "lotus-table"),
    "https://website-demo.example.com/demo/lotus-table",
  );
  assert.equal(demoUrl(undefined, "lotus-table"), undefined);
  assert.equal(normalizeStudioBaseUrl("javascript:alert(1)"), undefined);
  assert.equal(normalizeStudioBaseUrl("data:text/plain,secret"), undefined);
  assert.equal(
    normalizeStudioBaseUrl("https://user:password@example.com"),
    undefined,
  );
});

test("never returns unlisted demos and preserves listed disabled demos", () => {
  const listedEnabled = business();
  const listedDisabled = business({
    slug: "disabled-shop",
    name: "Disabled Shop",
    enabled: false,
  });
  const unlisted = business({
    slug: "private-shop",
    name: "Private Shop",
    studioVisibility: "unlisted",
  });
  const source = [unlisted, listedDisabled, listedEnabled];

  assert.deepEqual(
    filterAndSortStudioBusinesses(
      source,
      emptyStudioFilters,
      "name",
    ).map(({ slug }) => slug),
    ["alpha-shop", "disabled-shop"],
  );
  assert.deepEqual(
    filterAndSortStudioBusinesses(
      source,
      { ...emptyStudioFilters, enabled: "disabled" },
      "name",
    ).map(({ slug }) => slug),
    ["disabled-shop"],
  );
  assert.equal(
    studioCopyValues(
      listedDisabled,
      "http://localhost:3000",
      "https://example.com",
    ).currentUrl,
    undefined,
  );
  assert.equal(
    studioCopyValues(
      listedDisabled,
      "http://localhost:3000",
      "https://example.com",
    ).productionUrl,
    undefined,
  );
  assert.deepEqual(studioSummary(source), {
    total: 2,
    enabled: 1,
    draft: 2,
    ready: 0,
    contacted: 0,
    interested: 0,
    converted: 0,
    rejectedOrArchived: 0,
    byPreset: [["retail-local-shop", 2]],
  });
});

test("partitions the listed portfolio into 18 prospects and 6 templates", () => {
  const prospects = Array.from({ length: 18 }, (_, index) =>
    business({
      slug: `prospect-${index}`,
      name: `Prospect ${index}`,
      fictional: false,
    }),
  );
  const templates = Array.from({ length: 6 }, (_, index) =>
    business({
      slug: `template-${index}`,
      name: `Template ${index}`,
      fictional: true,
    }),
  );
  const source = [
    ...prospects,
    ...templates,
    business({
      slug: "private-template",
      studioVisibility: "unlisted",
    }),
  ];

  assert.equal(studioBusinessesForAudience(source, "prospects").length, 18);
  assert.equal(studioBusinessesForAudience(source, "templates").length, 6);
  assert.equal(studioBusinessesForAudience(source, "all").length, 24);
});

test("applies every Studio filter and each requested sort", () => {
  const source = [
    business(),
    business({
      slug: "bravo-auto",
      name: "Bravo Auto",
      businessType: "auto-repair",
      industryPreset: "auto-service",
      layoutPreset: "service-led",
      theme: "industrial",
      status: "ready",
      lastUpdated: "2026-07-28",
      fictional: false,
      enabled: false,
    }),
    business({
      slug: "charlie-cafe",
      name: "Charlie Cafe",
      businessType: "cafe",
      industryPreset: "restaurant-hospitality",
      layoutPreset: "hospitality",
      theme: "heritage",
      status: "contacted",
      lastUpdated: "2026-07-25",
    }),
  ];

  assert.deepEqual(
    filterAndSortStudioBusinesses(
      source,
      {
        ...emptyStudioFilters,
        query: "bravo",
        status: "ready",
        businessType: "auto-repair",
        industryPreset: "auto-service",
        layoutPreset: "service-led",
        theme: "industrial",
        fictional: "prospect",
        enabled: "disabled",
      },
      "recent",
    ).map(({ slug }) => slug),
    ["bravo-auto"],
  );
  assert.deepEqual(
    filterAndSortStudioBusinesses(source, emptyStudioFilters, "recent").map(
      ({ slug }) => slug,
    ),
    ["bravo-auto", "charlie-cafe", "alpha-shop"],
  );
  assert.deepEqual(
    filterAndSortStudioBusinesses(source, emptyStudioFilters, "name").map(
      ({ slug }) => slug,
    ),
    ["alpha-shop", "bravo-auto", "charlie-cafe"],
  );
  assert.deepEqual(
    filterAndSortStudioBusinesses(source, emptyStudioFilters, "status").map(
      ({ status }) => status,
    ),
    ["contacted", "draft", "ready"],
  );
  assert.deepEqual(
    filterAndSortStudioBusinesses(source, emptyStudioFilters, "type").map(
      ({ businessType }) => businessType,
    ),
    ["auto-repair", "cafe", "retail"],
  );
});

test("builds the exact share, route, creation, removal, and reference strings", () => {
  const values = studioCopyValues(
    business(),
    "http://localhost:3000/",
    "website-demo.example.com/",
  );
  assert.deepEqual(values, {
    route: "/demo/alpha-shop",
    currentUrl: "http://localhost:3000/demo/alpha-shop",
    productionUrl: "https://website-demo.example.com/demo/alpha-shop",
    creationCommand:
      "npm run demo:new -- --slug alpha-shop --name 'Alpha Shop' --type retail --preset retail-local-shop --layout storefront --theme friendly",
    removalPreviewCommand: "npm run demo:remove -- --slug alpha-shop",
    configReference: "src/content/businesses/alpha-shop.ts",
    imageReference: "public/businesses/alpha-shop/",
  });
  assert.match(
    studioCopyValues(
      business({ name: "O'Brien & Sons" }),
    ).creationCommand,
    /--name 'O''Brien & Sons'/,
  );
});
