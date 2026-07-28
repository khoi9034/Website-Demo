#!/usr/bin/env node
import {
  configuredSlugs,
  readRestaurantSummary,
} from "./restaurant-demo-tools.mjs";

try {
  const rows = await Promise.all(
    (await configuredSlugs()).map((slug) => readRestaurantSummary(slug)),
  );
  if (!rows.length) {
    console.log("No restaurant demos configured.");
  } else {
    console.table(rows);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
