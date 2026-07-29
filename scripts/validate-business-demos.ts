#!/usr/bin/env node
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { businessSchema, REQUIRED_DISCLOSURE } from "../src/lib/business-schema";
import {
  buildRegistrySource,
  businessPaths,
  configuredSlugs,
  REPOSITORY_ROOT,
} from "./business-demo-tools";

const STARTERS = {
  "lotus-table": {
    type: "restaurant",
    preset: "restaurant-hospitality",
    layout: "hospitality",
    theme: "heritage",
  },
  "concord-auto-lab": {
    type: "auto-repair",
    preset: "auto-service",
    layout: "service-led",
    theme: "industrial",
  },
  "luna-nail-studio": {
    type: "nail-salon",
    preset: "beauty-wellness",
    layout: "portfolio-led",
    theme: "luxury",
  },
  "piedmont-home-services": {
    type: "contractor",
    preset: "contractor-home-services",
    layout: "service-led",
    theme: "friendly",
  },
  "cabarrus-style-house": {
    type: "formalwear",
    preset: "retail-local-shop",
    layout: "storefront",
    theme: "editorial",
  },
  "queen-city-tax-advisory": {
    type: "tax-preparation",
    preset: "professional-services",
    layout: "professional",
    theme: "precision",
  },
} as const;

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

async function importConfig(config: string): Promise<unknown> {
  const loaded = (await import(
    `${pathToFileURL(config).href}?validate=${Date.now()}-${Math.random()}`
  )) as { default?: unknown };
  return loaded.default;
}

function collectLocalReferences(value: unknown, found: Set<string>): void {
  if (typeof value === "string") {
    if (
      value.startsWith("/businesses/") ||
      value.startsWith("/demo-media/") ||
      value.startsWith("/demo-placeholders/")
    ) {
      found.add(value);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectLocalReferences(item, found));
    return;
  }
  if (isObject(value)) {
    Object.values(value).forEach((item) => collectLocalReferences(item, found));
  }
}

export async function validateBusinessDemos(
  root = REPOSITORY_ROOT,
  requireStarters = root === REPOSITORY_ROOT,
): Promise<string[]> {
  const errors: string[] = [];
  let slugs: string[] = [];

  try {
    slugs = await configuredSlugs(root);
  } catch (error) {
    return [error instanceof Error ? error.message : String(error)];
  }

  const expectedRegistry = buildRegistrySource(slugs);
  const { registry } = businessPaths(root, "placeholder");
  try {
    const actualRegistry = await readFile(registry, "utf8");
    if (actualRegistry !== expectedRegistry) {
      errors.push(
        "src/generated/business-registry.ts is stale; run the registry generator.",
      );
    }
  } catch {
    errors.push("src/generated/business-registry.ts is missing.");
  }

  const seenConfigSlugs = new Map<string, string>();
  const parsedBySlug = new Map<string, JsonObject>();

  for (const fileSlug of slugs) {
    const targets = businessPaths(root, fileSlug);
    let raw: unknown;
    try {
      raw = await importConfig(targets.config);
    } catch (error) {
      errors.push(
        `${targets.config}: could not import configuration: ${
          error instanceof Error ? error.message : error
        }`,
      );
      continue;
    }

    const result = businessSchema.safeParse(raw);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(
          `${fileSlug}: ${issue.path.join(".") || "configuration"}: ${issue.message}`,
        );
      }
      continue;
    }

    const business = result.data as unknown as JsonObject;
    const configSlug = String(business.slug);
    if (configSlug !== fileSlug) {
      errors.push(
        `${fileSlug}: configuration slug "${configSlug}" must match its filename.`,
      );
    }
    const prior = seenConfigSlugs.get(configSlug);
    if (prior) {
      errors.push(
        `${fileSlug}: duplicate configured slug "${configSlug}" also used by ${prior}.`,
      );
    } else {
      seenConfigSlugs.set(configSlug, fileSlug);
    }
    if (business.disclosure !== REQUIRED_DISCLOSURE) {
      errors.push(`${fileSlug}: disclosure must match the required concept notice.`);
    }
    if (!(await exists(targets.assets))) {
      errors.push(`${fileSlug}: missing public/businesses/${fileSlug}/ asset folder.`);
    }

    const localReferences = new Set<string>();
    collectLocalReferences(business, localReferences);
    for (const reference of localReferences) {
      const localTarget = path.resolve(root, "public", `.${reference}`);
      const publicRoot = path.resolve(root, "public");
      const relative = path.relative(publicRoot, localTarget);
      if (
        !relative ||
        relative.startsWith(`..${path.sep}`) ||
        path.isAbsolute(relative)
      ) {
        errors.push(`${fileSlug}: unsafe local asset path "${reference}".`);
        continue;
      }
      if (
        reference.startsWith("/businesses/") &&
        !reference.startsWith(`/businesses/${fileSlug}/`)
      ) {
        errors.push(
          `${fileSlug}: business media must stay in /businesses/${fileSlug}/.`,
        );
      }
      if (!(await exists(localTarget))) {
        errors.push(`${fileSlug}: missing local asset "${reference}".`);
      }
    }

    parsedBySlug.set(configSlug, business);
  }

  if (requireStarters) {
    for (const [slug, expected] of Object.entries(STARTERS)) {
      const business = parsedBySlug.get(slug);
      if (!business) {
        errors.push(`Missing required starter demo "${slug}".`);
        continue;
      }
      const checks = {
        businessType: expected.type,
        industryPreset: expected.preset,
        layoutPreset: expected.layout,
        theme: expected.theme,
        status: "ready",
        fictional: true,
      };
      for (const [field, expectedValue] of Object.entries(checks)) {
        if (business[field] !== expectedValue) {
          errors.push(
            `${slug}: ${field} must be ${JSON.stringify(expectedValue)} for the starter demo.`,
          );
        }
      }
    }
  }

  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const errors = await validateBusinessDemos();
  if (errors.length) {
    console.error(`Business demo validation failed with ${errors.length} issue(s):`);
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
  } else {
    const count = (await configuredSlugs()).length;
    console.log(
      `Validated ${count} ${count === 1 ? "business demo" : "business demos"}.`,
    );
  }
}
