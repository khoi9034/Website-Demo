#!/usr/bin/env node
import {
  generateBusinessRegistry,
  REPOSITORY_ROOT,
} from "./business-demo-tools";
import path from "node:path";

try {
  const generated = await generateBusinessRegistry();
  console.log(
    `Generated ${generated.slugs.length} ${
      generated.slugs.length === 1 ? "entry" : "entries"
    } in ${path.relative(REPOSITORY_ROOT, generated.registry).replaceAll(path.sep, "/")}.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
