import {
  access,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

export const THEMES = ["heritage", "modern", "warm", "bold", "minimal"];
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseArgs(argv = process.argv.slice(2)) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) throw new Error(`Unexpected argument: ${token}`);
    const key = token.slice(2);
    if (key === "confirm") {
      args.confirm = true;
      continue;
    }
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for --${key}`);
    args[key] = value;
    index += 1;
  }
  return args;
}

export function validateSlug(slug) {
  if (!slug || slug.length > 64 || !SLUG_PATTERN.test(slug)) {
    throw new Error(
      "Slug must be 1-64 lowercase letters or numbers separated by single hyphens.",
    );
  }
  return slug;
}

export function demoPaths(root, slug) {
  const safeSlug = validateSlug(slug);
  return {
    config: path.join(root, "src", "content", "restaurants", `${safeSlug}.ts`),
    contentDir: path.join(root, "src", "content", "restaurants"),
    media: path.join(root, "public", "restaurants", safeSlug),
    mediaRoot: path.join(root, "public", "restaurants"),
  };
}

async function exists(target) {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

export async function configuredSlugs(root = process.cwd()) {
  const { contentDir } = demoPaths(root, "placeholder");
  if (!(await exists(contentDir))) return [];
  return (await readdir(contentDir))
    .filter((name) => name.endsWith(".ts") && name !== "index.ts")
    .map((name) => name.slice(0, -3))
    .sort();
}

export function buildRegistrySource(slugs) {
  const sorted = [...slugs].sort();
  if (!sorted.length) return "export const restaurantConfigs = [] as const;\n";
  const imports = sorted
    .map((slug, index) => `import restaurant${index} from "./${slug}";`)
    .join("\n");
  const entries = sorted.map((_, index) => `  restaurant${index},`).join("\n");
  return `${imports}${imports ? "\n\n" : ""}export const restaurantConfigs = [\n${entries}${entries ? "\n" : ""}] as const;\n`;
}

async function writeRegistry(root, slugs) {
  const { contentDir } = demoPaths(root, "placeholder");
  const registry = path.join(contentDir, "index.ts");
  const temporary = path.join(contentDir, `.index-${process.pid}.tmp`);
  await writeFile(temporary, buildRegistrySource(slugs), "utf8");
  await rename(temporary, registry);
}

export function buildConfigSource({ slug, name, cuisine, theme }) {
  const q = (value) => JSON.stringify(value);
  const today = new Date().toISOString().slice(0, 10);
  return `import type { RestaurantInput } from "@/lib/restaurant-schema";

const restaurant = {
  slug: ${q(slug)},
  name: ${q(name)},
  shortName: ${q(name)},
  cuisine: ${q(cuisine)},
  tagline: "Replace with an owner-approved tagline.",
  description: ${q(`Unofficial website concept for ${name}. Replace this sample description with approved content.`)},
  priceRange: "$$",
  status: "draft",
  theme: ${q(theme)},
  updatedAt: ${q(today)},
  sample: true,
  bilingual: false,
  disclosure: "Unofficial website concept prepared for discussion. Content and imagery require owner approval before publication.",
  contact: {
    phone: "+15550100000",
    displayPhone: "(555) 010-0000",
    email: "hello@example.com",
    address: {
      street: "Example address — replace before presenting",
      city: "Charlotte",
      state: "NC",
      zip: "28202",
    },
    parkingNote: "Replace with verified parking information.",
    serviceArea: "Replace with the verified service area.",
  },
  actions: {
    call: { label: "Call", href: "tel:+15550100000" },
    social: [],
  },
  hours: {
    days: [
      { day: "Monday", closed: true, periods: [] },
      { day: "Tuesday", closed: true, periods: [] },
      { day: "Wednesday", closed: true, periods: [] },
      { day: "Thursday", closed: true, periods: [] },
      { day: "Friday", closed: true, periods: [] },
      { day: "Saturday", closed: true, periods: [] },
      { day: "Sunday", closed: true, periods: [] },
    ],
    notice: "Sample hours — verify with the owner.",
    showOpenToday: true,
  },
  hero: {
    eyebrow: "Unofficial sample concept",
    heading: ${q(`Welcome to ${name}`)},
    text: "Replace this sample message with concise, owner-approved copy.",
    imageAlt: "Neutral sample image placeholder",
    primary: "call",
  },
  menu: {
    categories: [
      {
        id: "sample",
        name: "Sample menu",
        description: "Replace every item with verified, owner-approved menu content.",
        items: [
          {
            name: "Sample dish",
            description: "Placeholder menu item — not an actual restaurant offering.",
            featured: true,
            available: true,
          },
        ],
      },
    ],
  },
  highlights: [],
  gallery: [],
  faqs: [],
  form: { mode: "hidden" },
  footer: {
    note: "Sample content must be replaced or approved before publication.",
  },
  visibility: {
    featured: true,
    menu: true,
    story: false,
    highlights: false,
    gallery: false,
    catering: false,
    location: true,
    faqs: false,
    finalCta: true,
  },
  order: [
    "featured",
    "menu",
    "story",
    "highlights",
    "gallery",
    "catering",
    "location",
    "faqs",
    "finalCta",
  ],
} satisfies RestaurantInput;

export default restaurant;
`;
}

export async function createRestaurantDemo(
  { slug, name, cuisine, theme = "heritage" },
  root = process.cwd(),
) {
  validateSlug(slug);
  if (!name?.trim() || !cuisine?.trim()) {
    throw new Error("--name and --cuisine are required.");
  }
  if (!THEMES.includes(theme)) {
    throw new Error(`Theme must be one of: ${THEMES.join(", ")}.`);
  }

  const targets = demoPaths(root, slug);
  await mkdir(targets.contentDir, { recursive: true });
  await mkdir(targets.mediaRoot, { recursive: true });
  const slugs = await configuredSlugs(root);
  if (
    slugs.includes(slug) ||
    (await exists(targets.config)) ||
    (await exists(targets.media))
  ) {
    throw new Error(`Demo "${slug}" already exists; nothing was overwritten.`);
  }

  await mkdir(targets.media);
  try {
    await writeFile(
      targets.config,
      buildConfigSource({
        slug,
        name: name.trim(),
        cuisine: cuisine.trim(),
        theme,
      }),
      { encoding: "utf8", flag: "wx" },
    );
    await writeRegistry(root, [...slugs, slug]);
  } catch (error) {
    await rm(targets.config, { force: true });
    await rm(targets.media, { recursive: true, force: true });
    throw error;
  }
  return { ...targets, route: `/demo/${slug}` };
}

export async function previewRestaurantRemoval(slug, root = process.cwd()) {
  const targets = demoPaths(root, slug);
  if (!(await exists(targets.config))) {
    throw new Error(`No configured restaurant found for slug "${slug}".`);
  }
  return {
    config: targets.config,
    media: targets.media,
    mediaExists: await exists(targets.media),
  };
}

export async function removeRestaurantDemo(slug, root = process.cwd()) {
  const preview = await previewRestaurantRemoval(slug, root);
  const slugs = await configuredSlugs(root);
  await writeRegistry(
    root,
    slugs.filter((configuredSlug) => configuredSlug !== slug),
  );
  try {
    await rm(preview.config);
    if (preview.mediaExists) await rm(preview.media, { recursive: true });
  } catch (error) {
    await writeRegistry(root, slugs);
    throw error;
  }
  return preview;
}

export async function readRestaurantSummary(slug, root = process.cwd()) {
  const { config } = demoPaths(root, slug);
  const source = await readFile(config, "utf8");
  const readString = (field) =>
    source.match(new RegExp(`^\\s*${field}:\\s*["']([^"']+)["']`, "m"))?.[1];
  return {
    slug: readString("slug") || slug,
    name: readString("name") || "(unnamed)",
    cuisine: readString("cuisine") || "(unspecified)",
    theme: readString("theme") || "(unspecified)",
    status: readString("status") || "(unspecified)",
  };
}
