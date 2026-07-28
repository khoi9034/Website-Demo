import assert from "node:assert/strict";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, test } from "node:test";
import {
  configuredSlugs,
  createRestaurantDemo,
  previewRestaurantRemoval,
  removeRestaurantDemo,
  validateSlug,
} from "../scripts/restaurant-demo-tools.mjs";
import { lotusTable } from "../src/content/restaurants/lotus-table";
import { getRestaurant } from "../src/lib/restaurants";
import { restaurantSchema } from "../src/lib/restaurant-schema";

const roots: string[] = [];

async function tempProject() {
  const root = path.join(
    tmpdir(),
    `restaurant-demo-test-${process.pid}-${Date.now()}-${roots.length}`,
  );
  roots.push(root);
  await mkdir(path.join(root, "src", "content", "restaurants"), {
    recursive: true,
  });
  await mkdir(path.join(root, "public", "restaurants"), { recursive: true });
  await mkdir(path.join(root, "src", "components"), { recursive: true });
  await writeFile(path.join(root, "src", "components", "shared.ts"), "shared");
  return root;
}

afterEach(async () => {
  const { rm } = await import("node:fs/promises");
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  );
});

test("rejects invalid slugs", () => {
  for (const slug of ["Pho 88", "pho_88", "-pho", "pho-", "pho--88", "../pho"]) {
    assert.throws(() => validateSlug(slug), /Slug must/);
  }
  assert.equal(validateSlug("pho-88"), "pho-88");
});

test("validates the complete Lotus Table configuration", () => {
  assert.equal(restaurantSchema.parse(lotusTable).slug, "lotus-table");
  assert.throws(
    () => restaurantSchema.parse({ ...lotusTable, slug: "Lotus Table" }),
    /Slug must/,
  );
  assert.throws(
    () =>
      restaurantSchema.parse({
        ...lotusTable,
        themeOverrides: { "--restaurant-accent": "url(javascript:alert(1))" },
      }),
    /Theme colors/,
  );
});

test("accepts missing optional restaurant content", () => {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].map((day) => ({ day, closed: true, periods: [] }));
  const minimal = restaurantSchema.parse({
    slug: "minimal-demo",
    name: "Minimal Demo",
    shortName: "Minimal",
    cuisine: "Contemporary",
    description: "A deliberately minimal validated demo.",
    status: "draft",
    updatedAt: "2026-07-28",
    theme: "minimal",
    disclosure:
      "Unofficial website concept prepared for discussion. Content and imagery require owner approval before publication.",
    contact: {},
    actions: {},
    hours: { days },
    hero: { heading: "A minimal restaurant concept." },
    footer: {},
  });

  assert.equal(minimal.menu, undefined);
  assert.equal(minimal.story, undefined);
  assert.equal(minimal.sample, false);
  assert.equal(minimal.hours.showOpenToday, true);
});

test("returns undefined for an unknown demo route", () => {
  assert.equal(getRestaurant("does-not-exist"), undefined);
});

test("creates a demo without overwriting a duplicate slug", async () => {
  const root = await tempProject();
  const created = await createRestaurantDemo(
    {
      slug: "pho-88",
      name: "Pho 88",
      cuisine: "Vietnamese",
      theme: "heritage",
    },
    root,
  );

  assert.equal(created.route, "/demo/pho-88");
  assert.match(await readFile(created.config, "utf8"), /name: "Pho 88"/);
  assert.match(
    await readFile(
      path.join(root, "src", "content", "restaurants", "index.ts"),
      "utf8",
    ),
    /import restaurant0 from "\.\/pho-88"/,
  );
  assert.deepEqual(await configuredSlugs(root), ["pho-88"]);
  await assert.rejects(
    createRestaurantDemo(
      {
        slug: "pho-88",
        name: "Replacement",
        cuisine: "Vietnamese",
        theme: "heritage",
      },
      root,
    ),
    /already exists/,
  );
});

test("removal is a dry run until confirmed and never touches shared files", async () => {
  const root = await tempProject();
  await createRestaurantDemo(
    {
      slug: "sample-cafe",
      name: "Sample Cafe",
      cuisine: "Cafe",
      theme: "warm",
    },
    root,
  );

  const preview = await previewRestaurantRemoval("sample-cafe", root);
  await access(preview.config);
  await access(preview.media);

  await removeRestaurantDemo("sample-cafe", root);
  await assert.rejects(access(preview.config));
  await assert.rejects(access(preview.media));
  assert.match(
    await readFile(
      path.join(root, "src", "content", "restaurants", "index.ts"),
      "utf8",
    ),
    /restaurantConfigs = \[\]/,
  );
  assert.equal(
    await readFile(path.join(root, "src", "components", "shared.ts"), "utf8"),
    "shared",
  );
});
