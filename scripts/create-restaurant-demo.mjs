#!/usr/bin/env node
import { createRestaurantDemo, parseArgs } from "./restaurant-demo-tools.mjs";

try {
  const args = parseArgs();
  const created = await createRestaurantDemo(args);
  console.log(`Created ${created.config}`);
  console.log(`Created ${created.media}`);
  console.log(`Local route: ${created.route}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
