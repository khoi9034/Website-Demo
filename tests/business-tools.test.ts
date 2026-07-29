import assert from "node:assert/strict";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, test } from "node:test";
import {
  businessSchema,
  businessTypes,
  formSchema,
  REQUIRED_DISCLOSURE,
  type BusinessType,
} from "../src/lib/business-schema";
import {
  businessTypeDefaults,
  getBusinessTypeDefaults,
  industryPresets,
} from "../src/presets/industries";
import {
  buildMailtoHref,
  resolveAction,
} from "../src/lib/actions";
import { getBusiness } from "../src/lib/businesses";
import { actionLinkProps } from "../src/components/business/public-types";
import { getMenuActions } from "../src/components/sections/catalog-sections";
import {
  getServiceDetailGroups,
  isSectionAvailable,
  resolveSectionIds,
} from "../src/lib/sections";
import {
  buildConfigSource,
  buildRegistrySource,
  businessPaths,
  configuredSlugs,
  createBusinessDemo,
  generateBusinessRegistry,
  loadConfiguredBusinesses,
  normalizeCreateOptions,
  parseArgs,
  previewBusinessRemoval,
  readBusinessSummary,
  removeBusinessDemo,
  REPOSITORY_ROOT,
  validateSlug,
} from "../scripts/business-demo-tools";
import { validateBusinessDemos } from "../scripts/validate-business-demos";

const roots: string[] = [];

async function tempProject(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "website-demo-test-"));
  roots.push(root);
  await mkdir(path.join(root, "src", "components"), { recursive: true });
  await writeFile(path.join(root, "src", "components", "shared.ts"), "shared");
  return root;
}

afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  );
});

function minimalBusiness(type: BusinessType) {
  const defaults = getBusinessTypeDefaults(type);
  return {
    slug: `sample-${type}`,
    name: `Sample ${type}`,
    shortName: "Sample",
    businessType: type,
    industryPreset: defaults.industryPreset,
    layoutPreset: defaults.layoutPreset,
    theme: defaults.theme,
    description: "A deliberately minimal fictional concept.",
    timeZone: "America/New_York",
    fictional: true,
    status: "draft",
    lastUpdated: "2026-07-28",
    studioVisibility: "listed",
    enabled: true,
    disclosure: REQUIRED_DISCLOSURE,
    contact: {},
    hero: { heading: "A safe example concept." },
    actions: {},
    common: {},
    footer: {},
  };
}

test("every supported type maps to a valid industry branch", () => {
  assert.equal(Object.keys(businessTypeDefaults).length, businessTypes.length);
  for (const type of businessTypes) {
    const parsed = businessSchema.parse(minimalBusiness(type));
    const defaults = getBusinessTypeDefaults(type);
    assert.equal(parsed.businessType, type);
    assert.equal(parsed.industryPreset, defaults.industryPreset);
    assert.equal(parsed.layoutPreset, defaults.layoutPreset);
    assert.equal(parsed.theme, defaults.theme);
    assert.ok(industryPresets[parsed.industryPreset]);
  }
});

test("business-type defaults cover the documented preset and layout groups", () => {
  const groups = [
    {
      types: ["restaurant", "bakery", "cafe", "food-truck"],
      preset: "restaurant-hospitality",
      layout: "hospitality",
    },
    {
      types: [
        "auto-repair",
        "auto-detailing",
        "body-shop",
        "tire-shop",
        "specialty-automotive",
      ],
      preset: "auto-service",
      layout: "service-led",
    },
    {
      types: ["hair-salon", "nail-salon", "barbershop", "spa"],
      preset: "beauty-wellness",
      layout: "portfolio-led",
    },
    {
      types: ["beauty-supply", "clothing", "formalwear", "retail"],
      preset: "retail-local-shop",
      layout: "storefront",
    },
    {
      types: ["alterations", "shoe-repair", "dry-cleaning"],
      preset: "repair-alterations",
      layout: "service-led",
    },
    {
      types: [
        "contractor",
        "landscaping",
        "painting",
        "roofing",
        "flooring",
        "remodeling",
        "cleaning",
        "hvac",
        "plumbing",
        "electrical",
        "handyman",
      ],
      preset: "contractor-home-services",
      layout: "service-led",
    },
    {
      types: [
        "realtor",
        "insurance",
        "tax-preparation",
        "consulting",
        "photography",
        "event-planning",
      ],
      preset: "professional-services",
      layout: "professional",
    },
    {
      types: ["fitness", "dance", "martial-arts"],
      preset: "fitness-instruction",
      layout: "program-led",
    },
    {
      types: ["other"],
      preset: "custom-local-business",
      layout: "service-led",
    },
  ] as const;
  for (const group of groups) {
    for (const type of group.types) {
      const defaults = getBusinessTypeDefaults(type);
      assert.equal(defaults.industryPreset, group.preset);
      assert.equal(defaults.layoutPreset, group.layout);
    }
  }
});

test("rejects unsafe slugs, traversal, duplicate flags, and unknown flags", () => {
  for (const slug of [
    "Business",
    "business name",
    "business_name",
    "-business",
    "business-",
    "business--name",
    "../business",
    "business/other",
  ]) {
    assert.throws(() => validateSlug(slug), /Slug must/);
  }
  assert.equal(validateSlug("safe-business-2"), "safe-business-2");
  assert.throws(
    () => parseArgs(["--slug", "one", "--slug", "two"], ["slug"]),
    /more than once/,
  );
  assert.throws(
    () => parseArgs(["--surprise", "value"], ["slug"]),
    /Unknown option/,
  );
  assert.throws(
    () => businessPaths("C:\\temporary", "../outside"),
    /Slug must/,
  );
});

test("rejects invalid preset, layout, theme, and incompatible type preset", () => {
  const required = {
    slug: "sample-business",
    name: "Sample Business",
    type: "restaurant",
  };
  assert.throws(
    () => normalizeCreateOptions({ ...required, type: "not-a-type" }),
    /Business type/,
  );
  assert.throws(
    () => normalizeCreateOptions({ ...required, preset: "not-a-preset" }),
    /Industry preset/,
  );
  assert.throws(
    () => normalizeCreateOptions({ ...required, layout: "not-a-layout" }),
    /Layout preset/,
  );
  assert.throws(
    () => normalizeCreateOptions({ ...required, theme: "not-a-theme" }),
    /Theme/,
  );
  assert.throws(
    () =>
      buildConfigSource({
        ...required,
        preset: "auto-service",
      }),
    /requires preset/,
  );
});

test("common validation rejects unsafe URLs, duplicate sections, and bad actions", () => {
  const base = minimalBusiness("auto-repair");
  assert.throws(
    () => businessSchema.parse({ ...base, status: "not-a-status" }),
    /Invalid option/,
  );
  assert.throws(
    () => businessSchema.parse({ ...base, disclosure: "Shortened notice" }),
    /Invalid input/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        actions: {
          bad: { kind: "estimate", label: "Estimate", href: "javascript:alert(1)" },
        },
      }),
    /Action must use/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        sections: { order: ["services", "services"] },
      }),
    /duplicates/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        sections: { order: ["not-a-section"] },
      }),
    /Invalid option/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        hero: { heading: "Example", primaryAction: "missing" },
      }),
    /not configured/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        actions: {
          services: { kind: "section", label: "Services", target: "services" },
        },
        sections: { hidden: ["services"] },
      }),
    /hidden section/,
  );
});

test("validates action semantics, nested references, and auto-hidden targets", () => {
  const base = minimalBusiness("auto-repair");
  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        actions: {
          directions: {
            kind: "directions",
            label: "Directions",
            href: "tel:+17045550123",
          },
        },
      }),
    /incompatible/,
  );

  const download = businessSchema.parse({
    ...base,
    actions: {
      menu: {
        kind: "download-menu",
        label: "Download menu",
        href: "/businesses/sample-auto-repair/menu.pdf",
      },
    },
  });
  assert.equal(download.actions.menu?.href, "/businesses/sample-auto-repair/menu.pdf");

  assert.throws(
    () =>
      businessSchema.parse({
        ...base,
        services: {
          categories: [
            {
              id: "repair",
              name: "Repair",
              services: [{ name: "Brake service", action: "missing" }],
            },
          ],
        },
      }),
    /not configured/,
  );

  const restaurant = minimalBusiness("restaurant");
  assert.throws(
    () =>
      businessSchema.parse({
        ...restaurant,
        restaurant: {
          cuisine: "Sample",
          menu: {
            categories: [
              {
                id: "sample",
                name: "Sample",
                items: [{ name: "Sample dish" }],
              },
            ],
          },
          catering: {
            heading: "Catering",
            text: "Sample catering.",
            action: "missing",
          },
        },
      }),
    /not configured/,
  );

  const deadTarget = businessSchema.parse({
    ...base,
    actions: {
      services: {
        kind: "section",
        label: "Services",
        target: "services",
      },
    },
  });
  assert.equal(resolveAction(deadTarget, "services"), undefined);

  const omittedTarget = businessSchema.parse({
    ...base,
    services: {
      categories: [
        {
          id: "repair",
          name: "Repair",
          services: [{ name: "Brake service" }],
        },
      ],
    },
    actions: {
      services: {
        kind: "section",
        label: "Services",
        target: "services",
      },
    },
    sections: { order: [] },
  });
  assert.equal(resolveAction(omittedTarget, "services"), undefined);

  const deadFinalCta = businessSchema.parse({
    ...base,
    actions: {
      unavailable: {
        kind: "section",
        label: "View services",
        target: "services",
      },
      jump: {
        kind: "section",
        label: "Next step",
        target: "final-cta",
      },
    },
    common: {
      finalCta: {
        heading: "Next step",
        text: "Choose a service.",
        primaryAction: "unavailable",
      },
    },
    sections: { order: ["final-cta"] },
  });
  assert.deepEqual(resolveSectionIds(deadFinalCta), []);
  assert.equal(resolveAction(deadFinalCta, "jump"), undefined);
});

test("requires verification for real-business trust-sensitive claims", () => {
  const asProspect = (business: ReturnType<typeof minimalBusiness>) => ({
    ...business,
    fictional: false,
    conceptPositioning: "new-site-concept",
    verificationStatus: "public-facts-owner-confirmation-required",
    brand: {
      wordmark: "text",
      palette: {
        primary: "#112233",
        secondary: "#445566",
        accent: "#778899",
        surface: "#ffffff",
        text: "#111111",
      },
      paletteSource: "industry-fallback",
    },
  });
  const real = asProspect(minimalBusiness("contractor"));
  assert.throws(
    () => businessSchema.parse({ ...real, establishedYear: 2010 }),
    /established years must be explicitly verified/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...real,
        common: {
          financing: {
            heading: "Financing",
            text: "Unverified financing claim.",
          },
        },
      }),
    /financing or warranty claims must be explicitly verified/,
  );

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].map((day) => ({ day, status: "closed", periods: [] }));
  assert.throws(
    () =>
      businessSchema.parse({
        ...real,
        hours: {
          days,
          serviceMode: "on-site",
          emergencyServiceNote: "Emergency service available.",
        },
      }),
    /emergency-service claims must be explicitly verified/,
  );
  assert.throws(
    () =>
      businessSchema.parse({
        ...asProspect(minimalBusiness("nail-salon")),
        beauty: { productBrands: ["Example Brand"] },
      }),
    /product brands must be explicitly verified/,
  );

  const verified = businessSchema.parse({
    ...real,
    establishedYear: { value: 2010, verified: true },
    hours: {
      days,
      serviceMode: "on-site",
      emergencyServiceNote: {
        text: "Emergency service available.",
        verified: true,
      },
    },
    common: {
      financing: {
        heading: "Financing",
        text: "Owner-verified financing details.",
        verified: true,
      },
    },
  });
  assert.equal(
    typeof verified.establishedYear === "object"
      ? verified.establishedYear.value
      : undefined,
    2010,
  );

  const verifiedBrands = businessSchema.parse({
    ...asProspect(minimalBusiness("nail-salon")),
    beauty: {
      productBrands: {
        items: ["Owner-confirmed Brand"],
        verified: true,
      },
    },
  });
  assert.deepEqual(getServiceDetailGroups(verifiedBrands), [
    {
      title: "Verified product brands",
      items: ["Owner-confirmed Brand"],
    },
  ]);
  assert.equal(isSectionAvailable(verified, "financing"), true);
  assert.equal(
    businessSchema.parse({ ...minimalBusiness("restaurant"), establishedYear: 2026 })
      .establishedYear,
    2026,
  );
});

test("every industry preset includes trust, wording, and usable empty-state metadata", () => {
  for (const preset of Object.values(industryPresets)) {
    assert.ok(preset.recommendedTrust.length);
    assert.ok(preset.wording.offering);
    assert.ok(preset.wording.primaryAction);
    assert.ok(preset.wording.proof);
    assert.ok(preset.emptyState.heading);
    assert.ok(preset.emptyState.text);
  }
});

test("relevant presets and starter demos expose only populated service details", () => {
  for (const preset of [
    "auto-service",
    "beauty-wellness",
    "contractor-home-services",
    "retail-local-shop",
    "repair-alterations",
    "professional-services",
    "fitness-instruction",
  ] as const) {
    assert.ok(industryPresets[preset].sections.includes("service-details"));
  }

  for (const [slug, title] of [
    ["concord-auto-lab", "Vehicle types"],
    ["luna-nail-studio", "Salon policies"],
    ["cabarrus-style-house", "Store policies"],
    ["queen-city-tax-advisory", "Areas of expertise"],
  ] as const) {
    const business = getBusiness(slug);
    assert.ok(business);
    assert.ok(resolveSectionIds(business).includes("service-details"));
    assert.ok(
      getServiceDetailGroups(business).some((group) => group.title === title),
    );
  }

  const fitness = businessSchema.parse({
    ...minimalBusiness("fitness"),
    fitness: {
      programs: [{ name: "Introduction" }],
      classes: [
        {
          name: "Strength foundations",
          schedule: "Mondays at 6 PM",
        },
      ],
      membership: "Monthly membership details.",
    },
  });
  assert.ok(resolveSectionIds(fitness).includes("service-details"));
  assert.deepEqual(
    getServiceDetailGroups(fitness).map(({ title }) => title),
    ["Classes & schedule", "Membership"],
  );
  assert.match(
    getServiceDetailGroups(fitness)[0]?.items[0] || "",
    /Mondays at 6 PM/,
  );
});

test("missing optional content and actions remain valid and hidden by omission", () => {
  const parsed = businessSchema.parse(minimalBusiness("consulting"));
  assert.equal(parsed.hours, undefined);
  assert.equal(parsed.form, undefined);
  assert.deepEqual(parsed.actions, {});
  assert.deepEqual(parsed.common, {});
  assert.equal(resolveAction(parsed, "missing"), undefined);
  assert.equal(isSectionAvailable(parsed, "services"), false);
  assert.deepEqual(resolveSectionIds(parsed), []);

  const booking = businessSchema.parse({
    ...minimalBusiness("nail-salon"),
    form: { mode: "demo", purpose: "book-appointment" },
  });
  assert.equal(isSectionAvailable(booking, "booking"), true);
  assert.equal(isSectionAvailable(booking, "inquiry"), false);
});

test("demo and mailto form modes validate and mailto content is encoded", () => {
  assert.equal(
    formSchema.parse({ mode: "demo", purpose: "request-quote" }).mode,
    "demo",
  );
  assert.throws(
    () => formSchema.parse({ mode: "mailto", purpose: "general-contact" }),
    /recipientEmail/,
  );
  const href = buildMailtoHref(
    "owner@example.com",
    "Estimate & consultation",
    {
      Name: "A. Visitor",
      Email: "visitor@example.com",
      Phone: "555-0100",
      Message: "Please contact me tomorrow.",
    },
  );
  assert.match(href, /^mailto:owner@example\.com\?subject=/);
  assert.match(href, /Estimate%20%26%20consultation/);
  assert.match(href, /Please%20contact%20me%20tomorrow\./);
});

test("configured menu links fill only missing action kinds", () => {
  const configuredView = {
    id: "menu",
    kind: "view-menu",
    label: "Our menu",
    href: "https://example.com/menu",
    treatment: "text" as const,
    desktop: true,
    mobile: true,
    external: true,
  };
  const actions = getMenuActions(
    {
      externalMenuUrl: "https://example.com/fallback",
      menuPdf: "/businesses/sample/menu.pdf",
    },
    [configuredView],
  );
  assert.equal(actions[0], configuredView);
  assert.equal(actions[1]?.kind, "download-menu");
  assert.equal(actions[1]?.href, "/businesses/sample/menu.pdf");
  assert.deepEqual(actionLinkProps(actions[1]!), { download: true });
});

test("registry generation is marked, deterministic, and supports an empty set", () => {
  const source = buildRegistrySource(["zeta-shop", "alpha-shop", "zeta-shop"]);
  assert.match(source, /^\/\/ Generated by scripts\/generate-business-registry/);
  assert.ok(source.indexOf("alpha-shop") < source.indexOf("zeta-shop"));
  assert.equal((source.match(/zeta-shop/g) || []).length, 1);
  assert.match(buildRegistrySource([]), /businessConfigs = \[\] as const/);
});

test("unknown business resolution returns no public configuration", () => {
  assert.equal(getBusiness("does-not-exist"), undefined);
});

test("creates a draft listed demo and never overwrites a duplicate", async () => {
  const root = await tempProject();
  const created = await createBusinessDemo(
    {
      slug: "safe-auto",
      name: "Safe Auto",
      type: "auto-repair",
    },
    root,
  );

  assert.equal(created.route, "/demo/safe-auto");
  assert.equal(created.configRelative, "src/content/businesses/safe-auto.ts");
  assert.equal(created.assetsRelative, "public/businesses/safe-auto");
  await access(path.join(created.assets, ".gitkeep"));
  const source = await readFile(created.config, "utf8");
  assert.match(source, /status: "draft"/);
  assert.match(source, /studioVisibility: "listed"/);
  assert.match(source, new RegExp(REQUIRED_DISCLOSURE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.deepEqual(await configuredSlugs(root), ["safe-auto"]);
  const summary = await readBusinessSummary("safe-auto", root);
  assert.equal(summary.type, "auto-repair");
  assert.equal(summary.preset, "auto-service");

  await assert.rejects(
    createBusinessDemo(
      { slug: "safe-auto", name: "Replacement", type: "auto-repair" },
      root,
    ),
    /already exists/,
  );
  assert.match(await readFile(created.config, "utf8"), /name: "Safe Auto"/);
});

test("factory templates cover every industry preset branch", async () => {
  const root = await tempProject();
  const representatives: BusinessType[] = [
    "restaurant",
    "auto-repair",
    "nail-salon",
    "contractor",
    "formalwear",
    "alterations",
    "tax-preparation",
    "fitness",
    "other",
  ];

  for (const type of representatives) {
    await createBusinessDemo(
      {
        slug: `factory-${type}`,
        name: `Factory ${type}`,
        type,
      },
      root,
    );
  }
  assert.equal((await configuredSlugs(root)).length, representatives.length);
  assert.deepEqual(await validateBusinessDemos(root, false), []);
});

test("removal preview mutates nothing and confirmed removal stays isolated", async () => {
  const root = await tempProject();
  const sharedMedia = path.join(
    root,
    "public",
    "demo-media",
    "photoreal",
    "shared.webp",
  );
  await mkdir(path.dirname(sharedMedia), { recursive: true });
  await writeFile(sharedMedia, "shared media");
  const created = await createBusinessDemo(
    { slug: "sample-cafe", name: "Sample Cafe", type: "cafe" },
    root,
  );
  const preview = await previewBusinessRemoval("sample-cafe", root);
  assert.equal(preview.name, "Sample Cafe");
  assert.equal(preview.configRelative, "src/content/businesses/sample-cafe.ts");

  const dryRun = await removeBusinessDemo("sample-cafe", false, root);
  assert.equal(dryRun.removed, false);
  await access(created.config);
  await access(created.assets);

  const receipt = await removeBusinessDemo("sample-cafe", true, root);
  assert.equal(receipt.removed, true);
  await assert.rejects(access(created.config));
  await assert.rejects(access(created.assets));
  await access(sharedMedia);
  assert.equal(
    await readFile(path.join(root, "src", "components", "shared.ts"), "utf8"),
    "shared",
  );
  assert.match(
    await readFile(path.join(root, "src", "generated", "business-registry.ts"), "utf8"),
    /businessConfigs = \[\]/,
  );
});

test("failed confirmed removal restores the selected config and assets", async () => {
  const root = await tempProject();
  const created = await createBusinessDemo(
    { slug: "rollback-demo", name: "Rollback Demo", type: "other" },
    root,
  );
  const generated = path.join(root, "src", "generated");
  await rm(generated, { recursive: true });
  await writeFile(generated, "blocks registry directory");

  await assert.rejects(removeBusinessDemo("rollback-demo", true, root));
  await access(created.config);
  await access(created.assets);
});

test("validator detects stale registries and broken local image references", async () => {
  const root = await tempProject();
  const created = await createBusinessDemo(
    { slug: "image-demo", name: "Image Demo", type: "other" },
    root,
  );
  const withMissingImage = (await readFile(created.config, "utf8")).replace(
    "  contact:",
    '  brand: { logo: "/businesses/image-demo/missing.webp" },\n  contact:',
  );
  await writeFile(created.config, withMissingImage);
  await generateBusinessRegistry(root);

  const imageErrors = await validateBusinessDemos(root, false);
  assert.ok(imageErrors.some((error) => error.includes("missing.webp")));

  await writeFile(created.registry, "// stale\n");
  const registryErrors = await validateBusinessDemos(root, false);
  assert.ok(registryErrors.some((error) => error.includes("stale")));
});

test("validator detects slug-to-file mismatch and duplicate configured slugs", async () => {
  const root = await tempProject();
  await createBusinessDemo(
    { slug: "first-demo", name: "First Demo", type: "other" },
    root,
  );
  const duplicate = businessPaths(root, "duplicate-file");
  await mkdir(duplicate.assets, { recursive: true });
  await writeFile(
    duplicate.config,
    buildConfigSource({
      slug: "first-demo",
      name: "Duplicate Config",
      type: "other",
    }),
  );
  await generateBusinessRegistry(root);

  const errors = await validateBusinessDemos(root, false);
  assert.ok(errors.some((error) => error.includes("must match its filename")));
  assert.ok(errors.some((error) => error.includes("duplicate configured slug")));
});

test("the six required starter configurations remain valid in the expanded registry", async () => {
  const errors = await validateBusinessDemos(REPOSITORY_ROOT, true);
  assert.deepEqual(errors, []);

  const businesses = await loadConfiguredBusinesses(REPOSITORY_ROOT);
  const bySlug = new Map(businesses.map((business) => [business.slug, business]));
  assert.equal(bySlug.size, 24);
  assert.ok(businesses.every((business) => !business.common.trust));

  const lotus = bySlug.get("lotus-table");
  assert.ok(lotus && "restaurant" in lotus && lotus.restaurant);
  assert.equal(lotus.restaurant.menu.categories.length, 3);
  assert.equal(
    lotus.restaurant.menu.categories.reduce(
      (count, category) => count + category.items.length,
      0,
    ),
    8,
  );
  assert.ok(lotus.restaurant.catering);
  assert.equal(lotus.form?.mode, "demo");
  assert.equal(lotus.form?.purpose, "catering-inquiry");
  assert.equal(lotus.actions.order?.mobile, true);
  assert.equal(lotus.actions.call?.mobile, true);

  const auto = bySlug.get("concord-auto-lab");
  assert.ok(auto && "services" in auto && auto.services);
  assert.deepEqual(
    auto.services.categories.flatMap((category) =>
      category.services.map(({ name }) => name),
    ),
    [
      "Diagnostic evaluation",
      "Brake service",
      "Preventive maintenance",
      "Suspension inspection",
    ],
  );
  assert.ok(auto.common.projects?.length);
  assert.equal(auto.form?.purpose, "request-estimate");

  const nails = bySlug.get("luna-nail-studio");
  assert.ok(nails && "services" in nails && nails.services);
  assert.ok(
    nails.services.categories
      .flatMap(({ services }) => services)
      .every(({ startingPrice }) => startingPrice?.includes("sample")),
  );
  assert.ok(nails.common.team?.every(({ sample }) => sample));
  assert.equal(nails.form?.purpose, "book-appointment");

  const home = bySlug.get("piedmont-home-services");
  assert.ok(home && "services" in home && home.services);
  assert.ok(home.common.projects?.length);
  assert.ok(home.common.process?.length);
  assert.ok(home.common.serviceArea);
  assert.equal(home.form?.purpose, "request-quote");

  const retail = bySlug.get("cabarrus-style-house");
  assert.ok(retail && "retail" in retail && retail.retail);
  assert.ok(retail.retail.categories.length);
  assert.ok(retail.retail.products?.every(({ sample }) => sample));
  assert.equal(retail.form?.purpose, "product-inquiry");

  const tax = bySlug.get("queen-city-tax-advisory");
  assert.ok(tax && "professional" in tax && tax.professional);
  assert.equal(tax.professional.services.length, 3);
  assert.ok(tax.common.process?.length);
  assert.ok(tax.common.faqs?.length);
  assert.equal(tax.form?.purpose, "request-consultation");
});
