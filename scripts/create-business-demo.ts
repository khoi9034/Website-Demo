#!/usr/bin/env node
import {
  createBusinessDemo,
  normalizeCreateOptions,
  parseArgs,
} from "./business-demo-tools";

try {
  const options = normalizeCreateOptions(
    parseArgs(process.argv.slice(2), [
      "slug",
      "name",
      "type",
      "preset",
      "layout",
      "theme",
      "studio-visibility",
    ]),
  );
  const created = await createBusinessDemo(options);
  console.log(`Created ${created.configRelative}`);
  console.log(`Created ${created.assetsRelative}/`);
  console.log(`Route: ${created.route}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
