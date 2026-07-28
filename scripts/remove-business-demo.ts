#!/usr/bin/env node
import {
  parseArgs,
  previewBusinessRemoval,
  removeBusinessDemo,
} from "./business-demo-tools";

try {
  const args = parseArgs(process.argv.slice(2), ["slug", "confirm"], ["confirm"]);
  const slug = typeof args.slug === "string" ? args.slug : "";
  const preview = await previewBusinessRemoval(slug);
  console.log(`Business: ${preview.name}`);
  console.log(`Configuration: ${preview.configRelative}`);
  console.log(
    `Assets: ${preview.assetsRelative}/${preview.assetsExist ? "" : " (not present)"}`,
  );

  if (!args.confirm) {
    console.log("Nothing was deleted.");
    console.log(`Confirm with: npm run demo:remove -- --slug ${slug} --confirm`);
  } else {
    await removeBusinessDemo(slug, true);
    console.log(`Removed "${preview.name}" (${slug}).`);
    console.log("Shared application files and all other demos were untouched.");
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
