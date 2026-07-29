import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizePublicUrl,
  resolveDeploymentInfo,
} from "../src/lib/deployment-info";

const BUILD_TIMESTAMP = "2026-07-28T12:00:00.000Z";

test("normalizes safe public URLs and rejects unsafe or stateful URLs", () => {
  assert.equal(
    normalizePublicUrl(" preview.example.vercel.app/ "),
    "https://preview.example.vercel.app",
  );
  assert.equal(
    normalizePublicUrl("https://Example.com///"),
    "https://example.com",
  );
  assert.equal(
    normalizePublicUrl("http://localhost:3000/"),
    "http://localhost:3000",
  );

  for (const value of [
    "",
    "javascript:alert(1)",
    "ftp://example.com",
    "https://user:secret@example.com",
    "https://example.com/demo",
    "https://example.com?draft=1",
    "https://example.com#preview",
  ]) {
    assert.equal(normalizePublicUrl(value), undefined);
  }
});

test("uses safe local defaults without inventing deployment URLs", () => {
  assert.deepEqual(resolveDeploymentInfo({}, BUILD_TIMESTAMP), {
    projectName: "website-demo",
    environment: "local",
    currentUrl: undefined,
    currentHostname: undefined,
    productionUrl: undefined,
    productionHostname: undefined,
    commitSha: undefined,
    shortCommitSha: undefined,
    buildTimestamp: BUILD_TIMESTAMP,
    isLocal: true,
    isPreview: false,
    isProduction: false,
  });
});

test("resolves preview metadata and gives the explicit production URL priority", () => {
  const info = resolveDeploymentInfo(
    {
      NEXT_PUBLIC_PRODUCTION_URL: "https://www.example.com/",
      VERCEL_PROJECT_PRODUCTION_URL: "project.example.vercel.app",
      NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL:
        "public-project.example.vercel.app",
      VERCEL_URL: "preview.example.vercel.app/",
      NEXT_PUBLIC_VERCEL_URL: "public-preview.example.vercel.app",
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_SHA: "abcdef1234567890",
      NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA: "1111111111111111",
    },
    BUILD_TIMESTAMP,
  );

  assert.equal(info.environment, "preview");
  assert.equal(info.currentUrl, "https://preview.example.vercel.app");
  assert.equal(info.currentHostname, "preview.example.vercel.app");
  assert.equal(info.productionUrl, "https://www.example.com");
  assert.equal(info.productionHostname, "www.example.com");
  assert.equal(info.commitSha, "abcdef1234567890");
  assert.equal(info.shortCommitSha, "abcdef1");
  assert.equal(info.isPreview, true);
  assert.equal(info.isLocal, false);
  assert.equal(info.isProduction, false);
});

test("skips invalid production candidates and follows project URL precedence", () => {
  const info = resolveDeploymentInfo(
    {
      NEXT_PUBLIC_PRODUCTION_URL: "javascript:alert(1)",
      VERCEL_PROJECT_PRODUCTION_URL: "https://user:secret@example.com",
      NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL:
        "public-production.example.vercel.app/",
      VERCEL_URL: "current-production.example.vercel.app",
      VERCEL_ENV: "production",
    },
    BUILD_TIMESTAMP,
  );

  assert.equal(
    info.productionUrl,
    "https://public-production.example.vercel.app",
  );
  assert.equal(info.productionHostname, "public-production.example.vercel.app");
  assert.equal(info.isProduction, true);
});

test("leaves browser-origin production fallback to the production client", () => {
  const preview = resolveDeploymentInfo(
    {
      NEXT_PUBLIC_VERCEL_URL: "preview-only.example.vercel.app",
      NEXT_PUBLIC_VERCEL_ENV: "preview",
      NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA: "1234567890abcdef",
    },
    BUILD_TIMESTAMP,
  );
  assert.equal(preview.currentUrl, "https://preview-only.example.vercel.app");
  assert.equal(preview.productionUrl, undefined);
  assert.equal(preview.shortCommitSha, "1234567");

  const production = resolveDeploymentInfo(
    {
      VERCEL_URL: "production-only.example.vercel.app",
      VERCEL_ENV: "production",
    },
    BUILD_TIMESTAMP,
  );
  assert.equal(
    production.currentUrl,
    "https://production-only.example.vercel.app",
  );
  assert.equal(production.productionUrl, undefined);
  assert.equal(production.isProduction, true);
});
