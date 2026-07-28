import {
  access,
  lstat,
  mkdir,
  readFile,
  realpath,
  readdir,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  businessSchema,
  businessTypes,
  industryPresetNames,
  layoutPresetNames,
  REQUIRED_DISCLOSURE,
  themeNames,
  type BusinessConfig,
  type BusinessType,
} from "../src/lib/business-schema";
import {
  getBusinessTypeDefaults,
  getIndustryPreset,
} from "../src/presets/industries";

export const REPOSITORY_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type CliValue = string | boolean;
export type CliArgs = Record<string, CliValue>;

const enumValues = <T extends readonly string[]>(values: T) =>
  new Set<string>(values);
const validBusinessTypes = enumValues(businessTypes);
const validIndustryPresets = enumValues(industryPresetNames);
const validLayoutPresets = enumValues(layoutPresetNames);
const validThemes = enumValues(themeNames);

export function parseArgs(
  argv: string[],
  allowed: readonly string[],
  booleanFlags: readonly string[] = [],
): CliArgs {
  const result: CliArgs = {};
  const allowedSet = new Set(allowed);
  const booleanSet = new Set(booleanFlags);

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) throw new Error(`Unexpected argument: ${token}`);
    const key = token.slice(2);
    if (!allowedSet.has(key)) throw new Error(`Unknown option: --${key}`);
    if (key in result) throw new Error(`Option --${key} was provided more than once.`);
    if (booleanSet.has(key)) {
      result[key] = true;
      continue;
    }

    const value = argv[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for --${key}`);
    result[key] = value;
    index += 1;
  }

  return result;
}

function requiredString(args: CliArgs, key: string): string {
  const value = args[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`--${key} is required.`);
  }
  return value.trim();
}

export function validateSlug(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.length > 64 ||
    !SLUG_PATTERN.test(value)
  ) {
    throw new Error(
      "Slug must be 1-64 lowercase letters or numbers separated by single hyphens.",
    );
  }
  return value;
}

function assertInside(base: string, target: string): void {
  const relative = path.relative(path.resolve(base), path.resolve(target));
  if (!relative || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error(`Unsafe path outside ${base}: ${target}`);
  }
}

export function businessPaths(root: string, slug: string) {
  const safeSlug = validateSlug(slug);
  const contentRoot = path.resolve(root, "src", "content", "businesses");
  const assetRoot = path.resolve(root, "public", "businesses");
  const generatedRoot = path.resolve(root, "src", "generated");
  const config = path.resolve(contentRoot, `${safeSlug}.ts`);
  const assets = path.resolve(assetRoot, safeSlug);
  const registry = path.resolve(generatedRoot, "business-registry.ts");

  assertInside(contentRoot, config);
  assertInside(assetRoot, assets);
  assertInside(generatedRoot, registry);
  return { root, contentRoot, assetRoot, generatedRoot, config, assets, registry };
}

async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function assertResolvedInside(root: string, target: string): Promise<void> {
  const resolvedRoot = await realpath(root);
  let existing = path.resolve(target);
  while (!(await exists(existing))) {
    const parent = path.dirname(existing);
    if (parent === existing) {
      throw new Error(`Cannot resolve a safe parent for ${target}.`);
    }
    existing = parent;
  }
  const resolvedExisting = await realpath(existing);
  const relative = path.relative(resolvedRoot, resolvedExisting);
  if (
    relative.startsWith(`..${path.sep}`) ||
    relative === ".." ||
    path.isAbsolute(relative)
  ) {
    throw new Error(`Refusing to use a path outside the repository: ${target}`);
  }
}

export async function configuredSlugs(root = REPOSITORY_ROOT): Promise<string[]> {
  const { contentRoot } = businessPaths(root, "placeholder");
  if (!(await exists(contentRoot))) return [];

  const slugs: string[] = [];
  for (const entry of await readdir(contentRoot, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".ts")) continue;
    const slug = entry.name.slice(0, -3);
    try {
      slugs.push(validateSlug(slug));
    } catch {
      throw new Error(
        `Business configuration filename must be a safe slug: src/content/businesses/${entry.name}`,
      );
    }
  }
  return slugs.sort();
}

export function buildRegistrySource(slugs: readonly string[]): string {
  const sorted = [...new Set(slugs.map(validateSlug))].sort();
  const header =
    "// Generated by scripts/generate-business-registry.ts. Do not edit manually.\n";
  if (!sorted.length) {
    return `${header}\nexport const businessConfigs = [] as const;\n`;
  }
  const imports = sorted
    .map(
      (slug, index) =>
        `import business${index} from "../content/businesses/${slug}";`,
    )
    .join("\n");
  const entries = sorted.map((_, index) => `  business${index},`).join("\n");
  return `${header}\n${imports}\n\nexport const businessConfigs = [\n${entries}\n] as const;\n`;
}

async function atomicWrite(target: string, source: string): Promise<void> {
  await mkdir(path.dirname(target), { recursive: true });
  const temporary = path.join(
    path.dirname(target),
    `.${path.basename(target)}-${process.pid}-${Date.now()}.tmp`,
  );
  await writeFile(temporary, source, { encoding: "utf8", flag: "wx" });
  try {
    await rename(temporary, target);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}

export async function generateBusinessRegistry(
  root = REPOSITORY_ROOT,
): Promise<{ registry: string; slugs: string[]; source: string }> {
  const slugs = await configuredSlugs(root);
  const { registry } = businessPaths(root, "placeholder");
  await assertResolvedInside(root, path.dirname(registry));
  const source = buildRegistrySource(slugs);
  await atomicWrite(registry, source);
  return { registry, slugs, source };
}

function validateChoice(
  value: string | undefined,
  values: Set<string>,
  label: string,
): string | undefined {
  if (value === undefined) return undefined;
  if (!values.has(value)) {
    throw new Error(`${label} must be one of: ${[...values].join(", ")}.`);
  }
  return value;
}

export type CreateBusinessOptions = {
  slug: string;
  name: string;
  type: string;
  preset?: string;
  layout?: string;
  theme?: string;
  studioVisibility?: string;
};

export function normalizeCreateOptions(args: CliArgs): CreateBusinessOptions {
  const type = requiredString(args, "type");
  if (!validBusinessTypes.has(type)) {
    throw new Error(`Business type must be one of: ${businessTypes.join(", ")}.`);
  }
  const studioVisibility =
    typeof args["studio-visibility"] === "string"
      ? args["studio-visibility"]
      : undefined;
  if (
    studioVisibility !== undefined &&
    !["listed", "unlisted"].includes(studioVisibility)
  ) {
    throw new Error("Studio visibility must be listed or unlisted.");
  }

  return {
    slug: validateSlug(requiredString(args, "slug")),
    name: requiredString(args, "name"),
    type,
    preset: validateChoice(
      typeof args.preset === "string" ? args.preset : undefined,
      validIndustryPresets,
      "Industry preset",
    ),
    layout: validateChoice(
      typeof args.layout === "string" ? args.layout : undefined,
      validLayoutPresets,
      "Layout preset",
    ),
    theme: validateChoice(
      typeof args.theme === "string" ? args.theme : undefined,
      validThemes,
      "Theme",
    ),
    studioVisibility,
  };
}

function quote(value: string): string {
  return JSON.stringify(value);
}

function buildIndustryContentSource(preset: string): string {
  if (preset === "restaurant-hospitality") {
    return `  restaurant: {
    cuisine: "Replace with the verified cuisine or offering.",
    menu: {
      categories: [
        {
          id: "sample",
          name: "Sample menu",
          items: [
            {
              name: "Sample item",
              description: "Placeholder only — replace with an owner-approved item.",
            },
          ],
        },
      ],
    },
  },`;
  }
  if (preset === "retail-local-shop") {
    return `  retail: {
    categories: [
      {
        id: "sample",
        name: "Sample category",
        description: "Replace with an owner-approved product category.",
      },
    ],
    inventoryDisclaimer: "Sample content only. Call the business to verify availability.",
  },`;
  }
  if (preset === "professional-services") {
    return `  professional: {
    services: [
      {
        name: "Sample service",
        shortDescription: "Placeholder only — replace with a verified service.",
      },
    ],
  },`;
  }
  if (preset === "fitness-instruction") {
    return `  fitness: {
    programs: [
      {
        name: "Sample program",
        shortDescription: "Placeholder only — replace with a verified program.",
      },
    ],
  },`;
  }

  const services = `{
    heading: "Sample services",
    categories: [
      {
        id: "sample",
        name: "Sample services",
        services: [
          {
            name: "Sample service",
            shortDescription: "Placeholder only — replace with an owner-approved service.",
          },
        ],
      },
    ],
  }`;
  return preset === "custom-local-business"
    ? `  custom: { services: ${services} },`
    : `  services: ${services},`;
}

export function buildConfigSource(options: CreateBusinessOptions): string {
  const defaults = getBusinessTypeDefaults(options.type as BusinessType);
  const preset = options.preset ?? defaults.industryPreset;
  if (preset !== defaults.industryPreset) {
    throw new Error(
      `Business type "${options.type}" requires preset "${defaults.industryPreset}".`,
    );
  }
  const layout = options.layout ?? defaults.layoutPreset;
  const theme = options.theme ?? defaults.theme;
  const formPurpose = getIndustryPreset(defaults.industryPreset).formPurpose;
  const today = new Date().toISOString().slice(0, 10);
  const name = options.name.trim();
  const industryContent = buildIndustryContentSource(preset);

  return `import type { BusinessInput } from "@/lib/business-schema";

const business = {
  slug: ${quote(options.slug)},
  name: ${quote(name)},
  shortName: ${quote(name)},
  businessType: ${quote(options.type)},
  industryPreset: ${quote(preset)},
  layoutPreset: ${quote(layout)},
  theme: ${quote(theme)},
  tagline: "Replace with an owner-approved tagline.",
  description: ${quote(`Unofficial website concept for ${name}. Replace this sample description with approved content.`)},
  timeZone: "America/New_York",
  fictional: true,
  status: "draft",
  lastUpdated: ${quote(today)},
  studioVisibility: ${quote(options.studioVisibility ?? "listed")},
  enabled: true,
  disclosure: ${quote(REQUIRED_DISCLOSURE)},
  contact: {
    displayPhone: "(555) 010-0000",
    phone: "+15550100000",
    email: "hello@example.com",
    address: {
      street: "Example address — replace before presenting",
      city: "Charlotte",
      state: "NC",
      zip: "28202",
    },
  },
  actions: {
    call: {
      kind: "call",
      label: "Call",
      href: "tel:+15550100000",
      treatment: "primary",
      desktop: true,
      mobile: true,
      ariaLabel: ${quote(`Call ${name}`)},
    },
  },
  hours: {
    days: [
      { day: "Monday", status: "closed", periods: [] },
      { day: "Tuesday", status: "closed", periods: [] },
      { day: "Wednesday", status: "closed", periods: [] },
      { day: "Thursday", status: "closed", periods: [] },
      { day: "Friday", status: "closed", periods: [] },
      { day: "Saturday", status: "closed", periods: [] },
      { day: "Sunday", status: "closed", periods: [] },
    ],
    serviceMode: "storefront",
    temporaryNotice: "Sample hours — verify with the owner.",
  },
  hero: {
    eyebrow: "Concept Demo",
    heading: ${quote(`Welcome to ${name}`)},
    text: "Replace this sample message with concise, owner-approved copy.",
    primaryAction: "call",
  },
  sections: {},
  common: {},
${industryContent}
  form: { mode: "hidden", purpose: ${quote(formPurpose)} },
  footer: {
    note: "Sample content must be replaced or approved before publication.",
  },
} satisfies BusinessInput;

export default business;
`;
}

export async function createBusinessDemo(
  options: CreateBusinessOptions,
  root = REPOSITORY_ROOT,
) {
  const normalized = normalizeCreateOptions({
    slug: options.slug,
    name: options.name,
    type: options.type,
    ...(options.preset ? { preset: options.preset } : {}),
    ...(options.layout ? { layout: options.layout } : {}),
    ...(options.theme ? { theme: options.theme } : {}),
    ...(options.studioVisibility
      ? { "studio-visibility": options.studioVisibility }
      : {}),
  });
  const targets = businessPaths(root, normalized.slug);
  await assertResolvedInside(root, targets.contentRoot);
  await assertResolvedInside(root, targets.assetRoot);
  const currentSlugs = await configuredSlugs(root);
  if (
    currentSlugs.includes(normalized.slug) ||
    (await exists(targets.config)) ||
    (await exists(targets.assets))
  ) {
    throw new Error(
      `Demo "${normalized.slug}" already exists; nothing was overwritten.`,
    );
  }

  await mkdir(targets.contentRoot, { recursive: true });
  await mkdir(targets.assetRoot, { recursive: true });
  await mkdir(targets.assets);
  try {
    await writeFile(
      path.join(targets.assets, ".gitkeep"),
      "",
      { encoding: "utf8", flag: "wx" },
    );
    await writeFile(targets.config, buildConfigSource(normalized), {
      encoding: "utf8",
      flag: "wx",
    });
    businessSchema.parse(await importConfig(targets.config));
    await generateBusinessRegistry(root);
  } catch (error) {
    await rm(targets.config, { force: true });
    await rm(targets.assets, { recursive: true, force: true });
    throw error;
  }

  return {
    ...targets,
    route: `/demo/${normalized.slug}`,
    configRelative: path.relative(root, targets.config).replaceAll(path.sep, "/"),
    assetsRelative: path.relative(root, targets.assets).replaceAll(path.sep, "/"),
  };
}

async function importConfig(config: string): Promise<unknown> {
  const cacheBuster = `tooling=${Date.now()}-${Math.random()}`;
  const loaded = (await import(`${pathToFileURL(config).href}?${cacheBuster}`)) as {
    default?: unknown;
  };
  return loaded.default;
}

export async function loadConfiguredBusinesses(
  root = REPOSITORY_ROOT,
): Promise<BusinessConfig[]> {
  const businesses: BusinessConfig[] = [];
  for (const slug of await configuredSlugs(root)) {
    const { config } = businessPaths(root, slug);
    businesses.push(businessSchema.parse(await importConfig(config)));
  }
  return businesses;
}

export async function readBusinessSummary(
  slug: string,
  root = REPOSITORY_ROOT,
) {
  const { config } = businessPaths(root, slug);
  const business = businessSchema.parse(await importConfig(config));
  return {
    slug: business.slug,
    name: business.name,
    type: business.businessType,
    preset: business.industryPreset,
    layout: business.layoutPreset,
    theme: business.theme,
    status: business.status,
    studioVisibility: business.studioVisibility,
    lastUpdated: business.lastUpdated,
    route: `/demo/${business.slug}`,
  };
}

export async function previewBusinessRemoval(
  slug: string,
  root = REPOSITORY_ROOT,
) {
  const targets = businessPaths(root, slug);
  if (!(await exists(targets.config))) {
    throw new Error(`No configured business found for slug "${slug}".`);
  }
  const business = businessSchema.parse(await importConfig(targets.config));
  return {
    slug,
    name: business.name,
    config: targets.config,
    assets: targets.assets,
    assetsExist: await exists(targets.assets),
    configRelative: path.relative(root, targets.config).replaceAll(path.sep, "/"),
    assetsRelative: path.relative(root, targets.assets).replaceAll(path.sep, "/"),
  };
}

async function assertNotSymlink(target: string): Promise<void> {
  if ((await lstat(target)).isSymbolicLink()) {
    throw new Error(`Refusing to remove symbolic link target: ${target}`);
  }
}

export async function removeBusinessDemo(
  slug: string,
  confirm: boolean,
  root = REPOSITORY_ROOT,
) {
  const preview = await previewBusinessRemoval(slug, root);
  if (!confirm) return { ...preview, removed: false as const };

  await assertResolvedInside(root, preview.config);
  if (preview.assetsExist) await assertResolvedInside(root, preview.assets);
  await assertNotSymlink(preview.config);
  if (preview.assetsExist) await assertNotSymlink(preview.assets);

  const suffix = `.remove-${process.pid}-${Date.now()}`;
  const stagedConfig = `${preview.config}${suffix}`;
  const stagedAssets = `${preview.assets}${suffix}`;
  let configStaged = false;
  let assetsStaged = false;
  try {
    await rename(preview.config, stagedConfig);
    configStaged = true;
    if (preview.assetsExist) {
      await rename(preview.assets, stagedAssets);
      assetsStaged = true;
    }
    await generateBusinessRegistry(root);
  } catch (error) {
    if (assetsStaged && !(await exists(preview.assets))) {
      await rename(stagedAssets, preview.assets);
    }
    if (configStaged && !(await exists(preview.config))) {
      await rename(stagedConfig, preview.config);
    }
    await generateBusinessRegistry(root);
    throw error;
  }

  await rm(stagedConfig);
  if (assetsStaged) await rm(stagedAssets, { recursive: true });
  return { ...preview, removed: true as const };
}

export async function readRegistry(root = REPOSITORY_ROOT): Promise<string> {
  const { registry } = businessPaths(root, "placeholder");
  return readFile(registry, "utf8");
}
