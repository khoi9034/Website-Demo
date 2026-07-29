import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { StudioDashboard } from "../src/components/studio/studio-dashboard";
import type { StudioBusiness } from "../src/lib/studio-management";

test("Studio HTML includes only public management data", async () => {
  const previousToken = process.env.VERCEL_TOKEN;
  const sentinel = "vercel-secret-must-not-render";
  process.env.VERCEL_TOKEN = sentinel;

  try {
    const { default: StudioPage } = await import("../src/app/page");
    const html = renderToStaticMarkup(StudioPage());

    assert.match(html, /Demo Management Studio/);
    assert.match(html, /This management Studio is not private authentication/);
    assert.match(html, /Prospects \(\d+\)/);
    assert.match(html, /Templates \(\d+\)/);
    assert.match(html, /All \(\d+\)/);
    assert.doesNotMatch(html, new RegExp(sentinel, "i"));
    assert.doesNotMatch(html, /VERCEL_TOKEN|prj_[A-Za-z0-9]+/);
    assert.doesNotMatch(html, /[A-Za-z]:[\\/]|C%3A(?:%5C|\/)/i);
  } finally {
    if (previousToken === undefined) delete process.env.VERCEL_TOKEN;
    else process.env.VERCEL_TOKEN = previousToken;
  }
});

test("Studio renders prospect verification badges and an accessible palette", () => {
  const prospect: StudioBusiness = {
    slug: "verified-prospect",
    name: "Verified Prospect",
    businessType: "retail",
    industryPreset: "retail-local-shop",
    layoutPreset: "storefront",
    theme: "friendly",
    status: "draft",
    lastUpdated: "2026-07-28",
    studioVisibility: "listed",
    enabled: true,
    fictional: false,
    conceptPositioning: "alternative-redesign",
    verificationStatus: "public-facts-owner-confirmation-required",
    nameStatus: "owner-confirmation-required",
    palette: {
      primary: "#112233",
      secondary: "#445566",
      accent: "#778899",
      surface: "#ffffff",
      text: "#111111",
    },
    paletteSource: "public-signage",
  };
  const html = renderToStaticMarkup(
    <StudioDashboard
      businesses={[prospect]}
      deploymentInfo={{
        projectName: "website-demo",
        environment: "local",
        currentHostname: undefined,
        productionUrl: undefined,
        productionHostname: undefined,
        shortCommitSha: undefined,
        buildTimestamp: "2026-07-28T00:00:00.000Z",
        isProduction: false,
      }}
      includedDemoCount={1}
    />,
  );

  assert.match(html, /Positioning: Alternative Redesign/);
  assert.match(
    html,
    /Verification: Public Facts Owner Confirmation Required/,
  );
  assert.match(html, /Name: Owner Confirmation Required/);
  assert.match(html, /Brand palette: Primary #112233/);
  assert.match(html, /Palette: Public Signage/);
});
