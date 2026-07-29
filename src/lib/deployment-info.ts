export type DeploymentEnvironment = "local" | "preview" | "production";

export type DeploymentInfo = {
  projectName: "website-demo";
  environment: DeploymentEnvironment;
  currentUrl: string | undefined;
  currentHostname: string | undefined;
  productionUrl: string | undefined;
  productionHostname: string | undefined;
  commitSha: string | undefined;
  shortCommitSha: string | undefined;
  buildTimestamp: string;
  isLocal: boolean;
  isPreview: boolean;
  isProduction: boolean;
};

const BUILD_TIMESTAMP = new Date().toISOString();

export function normalizePublicUrl(
  value: string | undefined,
): string | undefined {
  const input = value?.trim();
  if (
    !input ||
    input.includes("?") ||
    input.includes("#") ||
    (/^https?:/i.test(input) && !/^https?:\/\//i.test(input)) ||
    (/^[a-z][a-z\d+.-]*:\/\//i.test(input) &&
      !/^https?:\/\//i.test(input))
  ) {
    return;
  }

  try {
    const url = new URL(
      input.startsWith("//")
        ? `https:${input}`
        : /^https?:\/\//i.test(input)
          ? input
          : `https://${input}`,
    );
    if (
      !["http:", "https:"].includes(url.protocol) ||
      !url.hostname ||
      url.username ||
      url.password ||
      !/^\/+$/.test(url.pathname) ||
      url.search ||
      url.hash
    ) {
      return;
    }
    return url.origin;
  } catch {
    return;
  }
}

function firstValue(...values: (string | undefined)[]): string | undefined {
  return values.map((value) => value?.trim()).find(Boolean);
}

function firstUrl(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    const normalized = normalizePublicUrl(value);
    if (normalized) return normalized;
  }
}

function hostname(url: string | undefined): string | undefined {
  return url ? new URL(url).hostname : undefined;
}

export function resolveDeploymentInfo(
  env: Readonly<Record<string, string | undefined>>,
  buildTimestamp = BUILD_TIMESTAMP,
): DeploymentInfo {
  const vercelEnvironment = firstValue(
    env.VERCEL_ENV,
    env.NEXT_PUBLIC_VERCEL_ENV,
  )?.toLowerCase();
  const environment: DeploymentEnvironment =
    vercelEnvironment === "production"
      ? "production"
      : vercelEnvironment === "preview"
        ? "preview"
        : "local";
  const currentUrl = firstUrl(
    env.VERCEL_URL,
    env.NEXT_PUBLIC_VERCEL_URL,
  );
  const productionUrl = firstUrl(
    env.NEXT_PUBLIC_PRODUCTION_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
  );
  const commitSha = firstValue(
    env.VERCEL_GIT_COMMIT_SHA,
    env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
  );

  return {
    projectName: "website-demo",
    environment,
    currentUrl,
    currentHostname: hostname(currentUrl),
    productionUrl,
    productionHostname: hostname(productionUrl),
    commitSha,
    shortCommitSha: commitSha?.slice(0, 7),
    buildTimestamp,
    isLocal: environment === "local",
    isPreview: environment === "preview",
    isProduction: environment === "production",
  };
}

export const deploymentInfo = resolveDeploymentInfo({
  NEXT_PUBLIC_PRODUCTION_URL: process.env.NEXT_PUBLIC_PRODUCTION_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL:
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
  VERCEL_URL: process.env.VERCEL_URL,
  NEXT_PUBLIC_VERCEL_URL: process.env.NEXT_PUBLIC_VERCEL_URL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
  VERCEL_GIT_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA,
  NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA:
    process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
});
