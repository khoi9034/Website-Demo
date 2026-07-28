#!/usr/bin/env node
import {
  parseArgs,
  previewRestaurantRemoval,
  removeRestaurantDemo,
} from "./restaurant-demo-tools.mjs";

try {
  const args = parseArgs();
  const preview = await previewRestaurantRemoval(args.slug);
  console.log("Restaurant-specific targets:");
  console.log(`- ${preview.config}`);
  console.log(`- ${preview.media}${preview.mediaExists ? "" : " (not present)"}`);

  if (!args.confirm) {
    console.log("Dry run only. Re-run with --confirm to delete these targets.");
  } else {
    await removeRestaurantDemo(args.slug);
    console.log(`Removed demo "${args.slug}". Shared application files were untouched.`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
