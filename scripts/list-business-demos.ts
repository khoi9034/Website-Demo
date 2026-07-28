#!/usr/bin/env node
import {
  configuredSlugs,
  readBusinessSummary,
} from "./business-demo-tools";

try {
  const rows = await Promise.all(
    (await configuredSlugs()).map((slug) => readBusinessSummary(slug)),
  );
  if (rows.length) console.table(rows);
  else console.log("No business demos configured.");
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
