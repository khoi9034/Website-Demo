import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BusinessSite,
  getBusinessMobileActions,
} from "../src/components/business/business-site";
import { resolveAction } from "../src/lib/actions";
import {
  businessSchema,
  REQUIRED_DISCLOSURE,
  type BusinessConfig,
} from "../src/lib/business-schema";
import {
  allBusinesses,
  getBusinessSlugs,
} from "../src/lib/businesses";
import { resolveSectionIds } from "../src/lib/sections";
import { getThemeStyle } from "../src/lib/themes";
import {
  generateMetadata,
  generateStaticParams,
} from "../src/app/demo/[slug]/page";
import {
  sharedMedia,
  sharedMediaItems,
  sharedMediaPackIds,
} from "../src/content/media/shared-media";

const EXPECTED_PROSPECTS = {
  "sun-sing-express": "Sun Sing Express Chinese Food",
  "not-just-franks": "Not Just Franks",
  "s-and-i-ice-cream": "S & I Ice Cream",
  "troutmans-bar-b-q": "Troutman’s Bar-B-Q",
  "avenues-restaurant": "Avenue’s Restaurant",
  "odalys-panaderia-pasteleria": "Odalys Panaderia y Pasteleria",
  "tacos-dona-felix": "Tacos Doña Felix",
  "taqueria-el-gavilan-df": "Taqueria El Gavilan D.F.",
  "picos-tacos": "Pico’s Tacos",
  "uptown-grill-food-truck": "Uptown Grill Food Truck",
  "el-nito-auto-repair": "El Nito Auto Repair",
  "fno-race-cars-powder-coating":
    "FNO Race Cars / Custom Powder Coating by FNO",
  "brother-auto-repair": "Brother Auto Repair LLC",
  "quiceaneras-dresses": "Quiceaneras Dresses",
  "nine80-hair-studio": "Nine80 Hair Studio",
  "la-palma-supermarket": "La Palma Supermarket",
  "the-beauty-depot": "The Beauty Depot",
  "b-and-k-beauty-5465": "B & K Beauty 5465",
} as const;

const TEMPLATE_SLUGS = [
  "lotus-table",
  "concord-auto-lab",
  "luna-nail-studio",
  "piedmont-home-services",
  "cabarrus-style-house",
  "queen-city-tax-advisory",
] as const;
const prospects = allBusinesses.filter(
  (business) => !business.fictional,
);

function contrastRatio(foreground: string, background: string): number {
  const luminance = (hex: string) => {
    const [red, green, blue] = hex
      .match(/[\da-f]{2}/gi)!
      .map((channel) => Number.parseInt(channel, 16) / 255)
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return red * 0.2126 + green * 0.7152 + blue * 0.0722;
  };
  const values = [luminance(foreground), luminance(background)].sort(
    (left, right) => right - left,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function collectImages(
  value: unknown,
  images: string[] = [],
): string[] {
  if (!value || typeof value !== "object") return images;
  if (Array.isArray(value)) {
    value.forEach((item) => collectImages(item, images));
    return images;
  }
  for (const [key, child] of Object.entries(value)) {
    if (
      typeof child === "string" &&
      ["image", "src", "logo", "favicon", "mapImage"].includes(key)
    ) {
      images.push(child);
    } else {
      collectImages(child, images);
    }
  }
  return images;
}

async function filesBelow(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const target = path.join(directory, entry.name);
      return entry.isDirectory() ? filesBelow(target) : [target];
    }),
  );
  return nested.flat();
}

test("all 18 exact prospect identities parse and remain public concept demos", () => {
  assert.equal(prospects.length, 18);
  assert.equal(
    new Set(prospects.map(({ slug }) => slug)).size,
    prospects.length,
  );
  assert.deepEqual(
    Object.fromEntries(prospects.map(({ slug, name }) => [slug, name])),
    EXPECTED_PROSPECTS,
  );
  assert.equal(
    prospects.find(({ slug }) => slug === "sun-sing-express")?.name,
    "Sun Sing Express Chinese Food",
  );

  for (const business of prospects) {
    assert.doesNotThrow(() => businessSchema.parse(business));
    assert.equal(business.enabled, true);
    assert.equal(business.studioVisibility, "listed");
    assert.equal(business.status, "ready");
    assert.equal(business.lastUpdated, "2026-07-28");
    assert.equal(business.disclosure, REQUIRED_DISCLOSURE);
    assert.equal(
      business.verificationStatus,
      "public-facts-owner-confirmation-required",
    );
    assert.notEqual(business.brand.paletteSource, "owner-confirmed");
    assert.equal(business.form?.mode, "demo");
    assert.ok(resolveSectionIds(business).length >= 4);
    assert.ok(resolveAction(business, business.hero.primaryAction));
    if (business.hero.secondaryAction) {
      assert.ok(resolveAction(business, business.hero.secondaryAction));
    }
    assert.ok(
      resolveAction(business, business.common.finalCta?.primaryAction),
    );
  }
});

test("special positioning, name review, and FNO short-name rules are retained", () => {
  const bySlug = new Map(prospects.map((business) => [business.slug, business]));
  assert.equal(
    bySlug.get("odalys-panaderia-pasteleria")?.conceptPositioning,
    "alternative-redesign",
  );
  assert.equal(
    bySlug.get("odalys-panaderia-pasteleria")?.hero.badge,
    "Existing-site redesign concept",
  );
  assert.equal(
    bySlug.get("quiceaneras-dresses")?.nameStatus,
    "owner-confirmation-required",
  );
  assert.equal(
    bySlug.get("fno-race-cars-powder-coating")?.shortName,
    "FNO Race Cars",
  );
});

test("every prospect has a safe, distinct five-color palette and varied presentation", () => {
  const palettes = prospects.map((business) => {
    const palette = business.brand.palette;
    assert.ok(palette);
    assert.equal(Object.keys(palette).length, 5);
    Object.values(palette).forEach((color) =>
      assert.match(color, /^#[\da-f]{6}$/i),
    );
    assert.ok(
      contrastRatio(palette.primary, palette.surface) >= 4.5,
      `${business.slug} primary color must support accessible small text`,
    );
    return JSON.stringify(palette);
  });
  assert.equal(new Set(palettes).size, 18);

  const presentations = new Set(
    prospects.map((business) =>
      [
        business.layoutPreset,
        business.theme,
        business.brand.typographyPreset,
        business.brand.imageTreatment,
        business.brand.accentTreatment,
        business.sections?.order?.join(","),
      ].join("|"),
    ),
  );
  assert.ok(presentations.size >= 12);
});

test("palette button contrast uses the foreground evaluated by the theme", () => {
  const style = getThemeStyle("warm", undefined, {
    primary: "#767676",
    secondary: "#767676",
    accent: "#767676",
    surface: "#ffffff",
    text: "#000000",
  });
  assert.equal(style["--site-accent-contrast"], "#000000");
  assert.equal(
    style["--site-paper"],
    "color-mix(in srgb, #ffffff 95%, #000000)",
  );
  assert.equal(
    style["--site-border"],
    "color-mix(in srgb, #000000 16%, transparent)",
  );
  assert.notEqual(style["--site-paper"], style["--site-surface"]);
});

test("all prospect imagery is local, labelled sample media, and resolves", async () => {
  for (const business of prospects) {
    const images = collectImages(business);
    assert.ok(images.length >= 3);
    for (const image of images) {
      assert.match(image, /^\/(?:businesses|demo-media|demo-placeholders)\//);
      await readFile(path.join(process.cwd(), "public", image.slice(1)));
    }

    const alts = JSON.stringify(business).match(
      /"[^"]*(?:imageAlt|alt)":"([^"]+)"/g,
    );
    assert.ok(alts?.length);
    for (const match of alts) {
      const alt = JSON.parse(`{${match}}`) as Record<string, string>;
      assert.match(Object.values(alt)[0] || "", /^Sample concept image:/);
    }
  }
});

test("shared photoreal media is complete, local, unique, and reusable", async () => {
  assert.equal(sharedMediaPackIds.length, 11);
  assert.equal(sharedMediaItems.length, 22);
  assert.equal(
    new Set(sharedMediaItems.map(({ id }) => id)).size,
    sharedMediaItems.length,
  );
  assert.equal(
    new Set(sharedMediaItems.map(({ src }) => src)).size,
    sharedMediaItems.length,
  );

  const manifestPaths = new Set(sharedMediaItems.map(({ src }) => src));
  for (const packId of sharedMediaPackIds) {
    assert.deepEqual(Object.keys(sharedMedia[packId]), ["hero", "detail"]);
  }

  const hashes: string[] = [];
  for (const item of sharedMediaItems) {
    assert.equal(item.generatedSampleMedia, true);
    assert.equal(item.packId, item.id.replace(/-(?:hero|detail)$/, ""));
    assert.match(item.src, /^\/demo-media\/photoreal\/[^/]+\/(?:hero|detail)\.webp$/);
    assert.doesNotMatch(item.src, /^https?:|^\/\//);
    assert.match(item.alt, /^Sample concept image:/);
    assert.ok(item.usage.length);
    const file = path.join(process.cwd(), "public", item.src.slice(1));
    const bytes = await readFile(file);
    const details = await stat(file);
    assert.ok(details.size > 20_000);
    assert.ok(details.size < 600_000);
    hashes.push(createHash("sha256").update(bytes).digest("hex"));
  }
  assert.equal(new Set(hashes).size, hashes.length);

  for (const business of prospects) {
    for (const image of collectImages(business).filter((src) =>
      src.startsWith("/demo-media/"),
    )) {
      assert.ok(manifestPaths.has(image as (typeof sharedMediaItems)[number]["src"]));
    }
  }
});

test("shared artwork is unique at rest and prospect asset folders contain no copies", async () => {
  const sharedRoot = path.join(
    process.cwd(),
    "public",
    "demo-placeholders",
    "shared",
  );
  const sharedFiles = await filesBelow(sharedRoot);
  assert.equal(sharedFiles.length, 33);
  const hashes = await Promise.all(
    sharedFiles.map(async (file) =>
      createHash("sha256").update(await readFile(file)).digest("hex"),
    ),
  );
  assert.equal(new Set(hashes).size, hashes.length);

  for (const slug of Object.keys(EXPECTED_PROSPECTS)) {
    const files = await readdir(
      path.join(process.cwd(), "public", "businesses", slug),
    );
    assert.deepEqual(files, [".gitkeep"]);
  }
});

test("only Nine80 promotes a verified external booking action and food stays honest", () => {
  const nine80 = prospects.find(
    ({ slug }) => slug === "nine80-hair-studio",
  )!;
  const booking = resolveAction(nine80, nine80.hero.primaryAction);
  assert.equal(booking?.kind, "book");
  assert.equal(booking?.label, "Book Appointment");
  assert.equal(
    booking?.href,
    "https://booksy.com/en-us/620877_nine80-hair-studio_barber-shop_26503_concord",
  );
  assert.equal(nine80.common.finalCta?.primaryAction, booking?.id);
  assert.deepEqual(
    getBusinessMobileActions(nine80).map(({ label }) => label),
    ["Book Appointment", "Call", "Directions"],
  );
  const laPalma = prospects.find(
    ({ slug }) => slug === "la-palma-supermarket",
  )!;
  assert.deepEqual(
    getBusinessMobileActions(laPalma).map(({ label }) => label),
    ["Visit the Store", "Call for availability", "Browse Categories"],
  );

  for (const business of prospects.filter(
    ({ businessType }) =>
      businessType === "restaurant" ||
      businessType === "bakery" ||
      businessType === "cafe" ||
      businessType === "food-truck",
  )) {
    assert.equal(
      Object.values(business.actions).some(
        (action) => action.kind === "order",
      ),
      false,
    );
  }
});

test("mobile actions stay valid, concise, unique, and limited to three", () => {
  for (const business of allBusinesses) {
    const actions = getBusinessMobileActions(business);
    assert.ok(actions.length <= 3);
    assert.equal(new Set(actions.map(({ id }) => id)).size, actions.length);
    assert.equal(new Set(actions.map(({ href }) => href)).size, actions.length);
    for (const action of actions) {
      assert.equal(action.mobile, true);
      assert.ok(action.href);
      assert.ok(action.label.length <= 30);
    }
  }
});

test("prospects contain no fabricated ratings, testimonials, or sensitive claims", () => {
  for (const business of prospects) {
    const source = JSON.stringify(business);
    assert.equal(business.common.trust?.testimonials?.length ?? 0, 0);
    assert.doesNotMatch(source, /"ratings?"\s*:|"reviewCount"\s*:|"reviews"\s*:/i);
    assert.doesNotMatch(
      source,
      /family-owned|veteran-owned|woman-owned|minority-owned|locally owned|award-winning|top-rated|number one|trusted for decades|certified professionals|licensed and insured/i,
    );
    assert.equal(business.establishedYear, undefined);
    assert.equal(business.common.financing, undefined);
  }
});

test("static generation includes all 18 prospects and all six templates", async () => {
  const generated = generateStaticParams().map(({ slug }) => slug);
  assert.equal(generated.length, 24);
  assert.deepEqual(new Set(generated), new Set(getBusinessSlugs()));
  Object.keys(EXPECTED_PROSPECTS).forEach((slug) =>
    assert.ok(generated.includes(slug)),
  );
  TEMPLATE_SLUGS.forEach((slug) => assert.ok(generated.includes(slug)));

  for (const slug of generated) {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug }),
    });
    assert.deepEqual(metadata.robots, {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    });
  }

  const missingMetadata = await generateMetadata({
    params: Promise.resolve({ slug: "not-a-real-demo" }),
  });
  assert.deepEqual(missingMetadata.robots, {
    index: false,
    follow: false,
  });
});

test("rendered prospect pages disclose the concept without secrets or negative site claims", () => {
  for (const business of prospects) {
    const renderable: BusinessConfig = {
      ...business,
      hero: { ...business.hero, image: undefined, imageAlt: undefined },
      sections: {
        ...business.sections,
        order: ["inquiry", "faqs", "final-cta"],
      },
    };
    const html = renderToStaticMarkup(<BusinessSite business={renderable} />);
    const renderedName = business.name.replaceAll("&", "&amp;");
    assert.match(
      html,
      new RegExp(renderedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
    assert.match(html, /Concept Demo:/);
    assert.match(html, /Customer quick actions/);
    assert.match(html, /Unofficial website concept prepared for discussion/);
    assert.doesNotMatch(html, /this business has no website|no website/i);
    assert.doesNotMatch(html, /VERCEL_TOKEN|prj_[A-Za-z0-9]+|\.vercel\/project\.json/i);
    assert.doesNotMatch(
      html,
      /(?:^|["'>(\s])[A-Za-z]:[\\/]|C%3A(?:%5C|\/)/i,
    );
    assert.doesNotMatch(html, /<img[^>]+src="https?:/i);
  }
});
