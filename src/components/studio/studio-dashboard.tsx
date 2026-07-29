"use client";

import { useEffect, useMemo, useState } from "react";
import type { DeploymentInfo } from "@/lib/deployment-info";
import {
  emptyStudioFilters,
  filterAndSortStudioBusinesses,
  listedStudioBusinesses,
  studioBusinessesForAudience,
  studioCopyValues,
  studioSummary,
  type StudioAudience,
  type StudioBusiness,
  type StudioFilters,
  type StudioSort,
  type StudioView,
} from "@/lib/studio-management";

const VIEW_STORAGE_KEY = "local-business-studio-view";
const controlClass =
  "min-h-11 w-full border border-stone-300 bg-white px-3 text-base font-normal normal-case tracking-normal text-stone-900 outline-none focus-visible:ring-2 focus-visible:ring-[#7a4e28] dark:border-white/20 dark:bg-[#18211c] dark:text-stone-100 sm:text-sm";
const secondaryButtonClass =
  "inline-flex min-h-11 items-center justify-center border border-stone-300 px-3 text-center text-xs font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-[#7a4e28] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/20 dark:text-stone-200 dark:hover:border-white/40 dark:hover:text-white";

type StudioDeploymentInfo = Pick<
  DeploymentInfo,
  | "projectName"
  | "environment"
  | "currentHostname"
  | "productionUrl"
  | "productionHostname"
  | "shortCommitSha"
  | "buildTimestamp"
  | "isProduction"
>;

function label(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function unique(values: readonly string[]) {
  return [...new Set(values)].sort();
}

function statusClasses(status: string) {
  if (status === "ready" || status === "converted")
    return "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";
  if (status === "rejected" || status === "archived")
    return "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200";
  if (
    ["interested", "meeting-scheduled", "proposal-sent"].includes(status)
  )
    return "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200";
  if (status === "contacted" || status === "revision-requested")
    return "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200";
  return "border-stone-300 bg-stone-100 text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200";
}

function SummaryTile({
  name,
  value,
}: {
  name: string;
  value: number | string;
}) {
  return (
    <div className="border border-stone-200 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
        {name}
      </dt>
      <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-stone-950 dark:text-white">
        {value}
      </dd>
    </div>
  );
}

function CountGroup({
  title,
  counts,
}: {
  title: string;
  counts: readonly (readonly [string, number])[];
}) {
  return (
    <section
      className="border border-stone-200 bg-white/75 p-5 dark:border-white/10 dark:bg-white/[0.04]"
      aria-label={title}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
        {title}
      </p>
      <dl className="mt-4 grid gap-2 sm:grid-cols-2">
        {counts.map(([name, count]) => (
          <div className="flex items-center justify-between gap-4" key={name}>
            <dt className="truncate text-sm text-stone-700 dark:text-stone-300">
              {label(name)}
            </dt>
            <dd className="font-semibold tabular-nums text-stone-950 dark:text-white">
              {count}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type CopyHandler = (text: string, description: string, key: string) => void;

function CopyButton({
  text,
  description,
  copyKey,
  copiedKey,
  onCopy,
  children,
}: {
  text: string;
  description: string;
  copyKey: string;
  copiedKey: string;
  onCopy: CopyHandler;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={secondaryButtonClass}
      onClick={() => onCopy(text, description, copyKey)}
      aria-label={`${description}${copiedKey === copyKey ? " — copied" : ""}`}
    >
      {copiedKey === copyKey ? "Copied" : children}
    </button>
  );
}

function RepositoryReferences({
  business,
  copiedKey,
  onCopy,
}: {
  business: StudioBusiness;
  copiedKey: string;
  onCopy: CopyHandler;
}) {
  const values = studioCopyValues(business);

  return (
    <details className="mt-4 border-t border-stone-200 pt-3 text-xs dark:border-white/10">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold text-stone-700 outline-none focus-visible:ring-2 focus-visible:ring-[#7a4e28] dark:text-stone-200">
        Open config &amp; image-folder references
      </summary>
      <dl className="grid gap-3 pb-2">
        <div>
          <dt className="font-semibold text-stone-600 dark:text-stone-300">
            Configuration
          </dt>
          <dd className="mt-1">
            <code className="break-all text-stone-500 dark:text-stone-400">
              {values.configReference}
            </code>
          </dd>
          <CopyButton
            text={values.configReference}
            description={`Copy configuration reference for ${business.name}`}
            copyKey={`${business.slug}:config`}
            copiedKey={copiedKey}
            onCopy={onCopy}
          >
            Copy config path
          </CopyButton>
        </div>
        <div>
          <dt className="font-semibold text-stone-600 dark:text-stone-300">
            Image folder
          </dt>
          <dd className="mt-1">
            <code className="break-all text-stone-500 dark:text-stone-400">
              {values.imageReference}
            </code>
          </dd>
          <CopyButton
            text={values.imageReference}
            description={`Copy image-folder reference for ${business.name}`}
            copyKey={`${business.slug}:images`}
            copiedKey={copiedKey}
            onCopy={onCopy}
          >
            Copy image path
          </CopyButton>
        </div>
      </dl>
    </details>
  );
}

function DemoActions({
  business,
  currentOrigin,
  productionUrl,
  copiedKey,
  onCopy,
}: {
  business: StudioBusiness;
  currentOrigin?: string;
  productionUrl?: string;
  copiedKey: string;
  onCopy: CopyHandler;
}) {
  const values = studioCopyValues(business, currentOrigin, productionUrl);

  return (
    <div className="grid gap-2">
      {business.enabled ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <a
              href={values.route}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center bg-[#25352b] px-3 text-center text-xs font-semibold text-white outline-none transition hover:bg-[#17251c] focus-visible:ring-2 focus-visible:ring-[#7a4e28] focus-visible:ring-offset-2 dark:bg-[#d7c7a4] dark:text-[#18211c]"
              aria-label={`Open current demo for ${business.name} in a new tab`}
            >
              Open current
            </a>
            {values.currentUrl ? (
              <CopyButton
                text={values.currentUrl}
                description={`Copy current link for ${business.name}`}
                copyKey={`${business.slug}:current`}
                copiedKey={copiedKey}
                onCopy={onCopy}
              >
                Copy current
              </CopyButton>
            ) : (
              <span className="inline-flex min-h-11 items-center justify-center border border-stone-200 px-3 text-center text-xs text-stone-500 dark:border-white/10 dark:text-stone-400">
                Current link loading
              </span>
            )}
          </div>
          {values.productionUrl && (
            <div className="grid gap-2 sm:grid-cols-2">
              <a
                href={values.productionUrl}
                target="_blank"
                rel="noreferrer"
                className={secondaryButtonClass}
                aria-label={`Open production demo for ${business.name} in a new tab`}
              >
                Open production
              </a>
              <CopyButton
                text={values.productionUrl}
                description={`Copy production link for ${business.name}`}
                copyKey={`${business.slug}:production`}
                copiedKey={copiedKey}
                onCopy={onCopy}
              >
                Copy production
              </CopyButton>
            </div>
          )}
        </>
      ) : (
        <p className="border border-amber-300 bg-amber-50 px-3 py-3 text-xs font-semibold text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
          Disabled route — enable this configuration before opening or sharing
          it.
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <CopyButton
          text={values.route}
          description={`Copy route for ${business.name}`}
          copyKey={`${business.slug}:route`}
          copiedKey={copiedKey}
          onCopy={onCopy}
        >
          Copy route
        </CopyButton>
        <CopyButton
          text={values.creationCommand}
          description={`Copy creation command for ${business.name}`}
          copyKey={`${business.slug}:create`}
          copiedKey={copiedKey}
          onCopy={onCopy}
        >
          Copy create command
        </CopyButton>
      </div>
      <CopyButton
        text={values.removalPreviewCommand}
        description={`Copy removal preview command for ${business.name}`}
        copyKey={`${business.slug}:remove`}
        copiedKey={copiedKey}
        onCopy={onCopy}
      >
        Copy removal preview
      </CopyButton>
    </div>
  );
}

function DemoBadges({ business }: { business: StudioBusiness }) {
  return (
    <div className="flex flex-wrap gap-2">
      <span
        className={`rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${statusClasses(business.status)}`}
      >
        {label(business.status)}
      </span>
      <span className="rounded-full border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 dark:border-white/20 dark:text-stone-300">
        {business.enabled ? "Enabled" : "Disabled"}
      </span>
      <span className="rounded-full border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 dark:border-white/20 dark:text-stone-300">
        Listed
      </span>
      <span className="rounded-full border border-stone-300 px-2.5 py-1 text-xs font-semibold text-stone-600 dark:border-white/20 dark:text-stone-300">
        {business.fictional ? "Fictional sample" : "Prospect concept"}
      </span>
      {business.conceptPositioning && (
        <span
          className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200"
          aria-label={`Concept positioning: ${label(business.conceptPositioning)}`}
        >
          Positioning: {label(business.conceptPositioning)}
        </span>
      )}
      {business.verificationStatus && (
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
            business.verificationStatus === "owner-confirmed"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
              : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
          }`}
          aria-label={`Verification status: ${label(business.verificationStatus)}`}
        >
          Verification: {label(business.verificationStatus)}
        </span>
      )}
      {business.nameStatus && (
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
            business.nameStatus === "owner-confirmation-required"
              ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
              : "border-stone-300 bg-stone-100 text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200"
          }`}
          aria-label={`Name status: ${label(business.nameStatus)}`}
        >
          Name: {label(business.nameStatus)}
        </span>
      )}
    </div>
  );
}

function PaletteSwatches({ business }: { business: StudioBusiness }) {
  if (!business.palette) return null;
  const colors = Object.entries(business.palette);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
      <span
        className="flex gap-1"
        role="img"
        aria-label={`Brand palette: ${colors
          .map(([name, color]) => `${label(name)} ${color}`)
          .join(", ")}`}
      >
        {colors.map(([name, color]) => (
          <span
            aria-hidden="true"
            className="size-5 border border-black/20 dark:border-white/30"
            key={name}
            style={{ backgroundColor: color }}
            title={`${label(name)} ${color}`}
          />
        ))}
      </span>
      {business.paletteSource && (
        <span>Palette: {label(business.paletteSource)}</span>
      )}
    </div>
  );
}

function DemoCard({
  business,
  currentOrigin,
  productionUrl,
  copiedKey,
  onCopy,
}: {
  business: StudioBusiness;
  currentOrigin?: string;
  productionUrl?: string;
  copiedKey: string;
  onCopy: CopyHandler;
}) {
  const values = studioCopyValues(business);

  return (
    <article className="flex min-h-full flex-col border border-stone-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:p-6">
      <DemoBadges business={business} />
      <PaletteSwatches business={business} />
      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">
          {label(business.businessType)}
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
          {business.name}
        </h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {business.slug}
        </p>
        <code className="mt-2 block break-all text-xs text-stone-500 dark:text-stone-400">
          {values.route}
        </code>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-stone-200 py-4 text-sm dark:border-white/10">
        {[
          ["Preset", business.industryPreset],
          ["Layout", business.layoutPreset],
          ["Theme", business.theme],
          ["Updated", business.lastUpdated],
        ].map(([term, value]) => (
          <div key={term}>
            <dt className="text-[0.65rem] uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {term}
            </dt>
            <dd className="mt-1 font-medium text-stone-800 dark:text-stone-200">
              {term === "Updated" ? (
                <time dateTime={value}>{value}</time>
              ) : (
                label(value)
              )}
            </dd>
          </div>
        ))}
      </dl>

      <RepositoryReferences
        business={business}
        copiedKey={copiedKey}
        onCopy={onCopy}
      />
      <div className="mt-auto pt-5">
        <DemoActions
          business={business}
          currentOrigin={currentOrigin}
          productionUrl={productionUrl}
          copiedKey={copiedKey}
          onCopy={onCopy}
        />
      </div>
    </article>
  );
}

function DemoTable({
  businesses,
  currentOrigin,
  productionUrl,
  copiedKey,
  onCopy,
}: {
  businesses: readonly StudioBusiness[];
  currentOrigin?: string;
  productionUrl?: string;
  copiedKey: string;
  onCopy: CopyHandler;
}) {
  return (
    <div className="max-w-full overflow-x-auto border border-stone-200 bg-white dark:border-white/10 dark:bg-white/[0.04]">
      <table className="w-full min-w-[72rem] border-collapse text-left text-sm">
        <caption className="sr-only">
          Configured business demos and management actions
        </caption>
        <thead className="bg-stone-100 text-xs uppercase tracking-wider text-stone-600 dark:bg-white/[0.06] dark:text-stone-300">
          <tr>
            <th className="px-4 py-3" scope="col">
              Business
            </th>
            <th className="px-4 py-3" scope="col">
              Configuration
            </th>
            <th className="px-4 py-3" scope="col">
              Status
            </th>
            <th className="px-4 py-3" scope="col">
              Route & references
            </th>
            <th className="px-4 py-3" scope="col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200 dark:divide-white/10">
          {businesses.map((business) => {
            const values = studioCopyValues(business);
            return (
              <tr className="align-top" key={business.slug}>
                <th className="w-56 px-4 py-4 font-normal" scope="row">
                  <strong className="block text-base text-stone-950 dark:text-white">
                    {business.name}
                  </strong>
                  <span className="mt-1 block text-xs text-stone-500 dark:text-stone-400">
                    {business.slug}
                  </span>
                  <div className="mt-3">
                    <DemoBadges business={business} />
                    <PaletteSwatches business={business} />
                  </div>
                </th>
                <td className="w-52 px-4 py-4">
                  <dl className="grid gap-2 text-xs">
                    <div>
                      <dt className="text-stone-500 dark:text-stone-400">
                        Type
                      </dt>
                      <dd>{label(business.businessType)}</dd>
                    </div>
                    <div>
                      <dt className="text-stone-500 dark:text-stone-400">
                        Preset
                      </dt>
                      <dd>{label(business.industryPreset)}</dd>
                    </div>
                    <div>
                      <dt className="text-stone-500 dark:text-stone-400">
                        Layout
                      </dt>
                      <dd>{label(business.layoutPreset)}</dd>
                    </div>
                    <div>
                      <dt className="text-stone-500 dark:text-stone-400">
                        Theme
                      </dt>
                      <dd>{label(business.theme)}</dd>
                    </div>
                  </dl>
                </td>
                <td className="w-32 px-4 py-4">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses(business.status)}`}
                  >
                    {label(business.status)}
                  </span>
                  <time
                    className="mt-3 block text-xs text-stone-500 dark:text-stone-400"
                    dateTime={business.lastUpdated}
                  >
                    {business.lastUpdated}
                  </time>
                </td>
                <td className="w-72 px-4 py-4">
                  <code className="break-all text-xs text-stone-600 dark:text-stone-300">
                    {values.route}
                  </code>
                  <RepositoryReferences
                    business={business}
                    copiedKey={copiedKey}
                    onCopy={onCopy}
                  />
                </td>
                <td className="w-80 px-4 py-4">
                  <DemoActions
                    business={business}
                    currentOrigin={currentOrigin}
                    productionUrl={productionUrl}
                    copiedKey={copiedKey}
                    onCopy={onCopy}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState({
  filtered,
  onClear,
}: {
  filtered: boolean;
  onClear: () => void;
}) {
  return (
    <div className="border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.03]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
        {filtered ? "No matching demos" : "No listed demos configured"}
      </p>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
        {filtered ? "Try a broader search or filter." : "Create the first concept."}
      </h3>
      {filtered ? (
        <button
          className={`${secondaryButtonClass} mt-6`}
          type="button"
          onClick={onClear}
        >
          Clear all filters
        </button>
      ) : (
        <code className="mt-6 inline-block max-w-full overflow-x-auto bg-stone-900 px-4 py-3 text-left text-xs text-stone-100">
          npm run demo:new -- --slug sample-business --name &apos;Sample
          Business&apos; --type other
        </code>
      )}
    </div>
  );
}

function FilterSelect({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: string;
  options: readonly (readonly [string, string])[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
      {name}
      <select
        className={controlClass}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        <option value="">All</option>
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

export function StudioDashboard({
  businesses,
  deploymentInfo,
  includedDemoCount,
}: {
  businesses: readonly StudioBusiness[];
  deploymentInfo: StudioDeploymentInfo;
  includedDemoCount: number;
}) {
  const listed = useMemo(
    () => listedStudioBusinesses(businesses),
    [businesses],
  );
  const [filters, setFilters] =
    useState<StudioFilters>(() => ({
      ...emptyStudioFilters,
      fictional: "prospect",
    }));
  const [sort, setSort] = useState<StudioSort>("recent");
  const [view, setView] = useState<StudioView>("cards");
  const [currentOrigin, setCurrentOrigin] = useState<string>();
  const [copiedKey, setCopiedKey] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const audience: StudioAudience =
    filters.fictional === "fictional"
      ? "templates"
      : filters.fictional === "prospect"
        ? "prospects"
        : "all";
  const audienceBusinesses = useMemo(
    () => studioBusinessesForAudience(listed, audience),
    [audience, listed],
  );
  const audienceCounts = useMemo(
    () => ({
      prospects: studioBusinessesForAudience(listed, "prospects").length,
      templates: studioBusinessesForAudience(listed, "templates").length,
      all: listed.length,
    }),
    [listed],
  );
  const summary = useMemo(
    () => studioSummary(audienceBusinesses),
    [audienceBusinesses],
  );
  const visible = useMemo(
    () => filterAndSortStudioBusinesses(listed, filters, sort),
    [filters, listed, sort],
  );
  const options = useMemo(
    () => ({
      statuses: unique(listed.map(({ status }) => status)),
      types: unique(listed.map(({ businessType }) => businessType)),
      presets: unique(listed.map(({ industryPreset }) => industryPreset)),
      layouts: unique(listed.map(({ layoutPreset }) => layoutPreset)),
      themes: unique(listed.map(({ theme }) => theme)),
    }),
    [listed],
  );
  const filtered = Object.entries(filters).some(
    ([key, value]) => key !== "fictional" && Boolean(value),
  );
  const currentHost =
    deploymentInfo.currentHostname ||
    (currentOrigin ? new URL(currentOrigin).host : undefined);
  const resolvedProductionUrl =
    deploymentInfo.productionUrl ||
    (deploymentInfo.isProduction ? currentOrigin : undefined);
  const resolvedProductionHost = resolvedProductionUrl
    ? new URL(resolvedProductionUrl).host
    : undefined;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setCurrentOrigin(window.location.origin);
      try {
        const preferredView = window.localStorage.getItem(VIEW_STORAGE_KEY);
        if (preferredView === "cards" || preferredView === "table")
          setView(preferredView);
      } catch {
        // The default card view still works when browser storage is unavailable.
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function setFilter<Key extends keyof StudioFilters>(
    key: Key,
    value: StudioFilters[Key],
  ) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function chooseView(nextView: StudioView) {
    setView(nextView);
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, nextView);
    } catch {
      // Preference persistence is optional; the selected view still works.
    }
  }

  function chooseAudience(nextAudience: StudioAudience) {
    setFilter(
      "fictional",
      nextAudience === "templates"
        ? "fictional"
        : nextAudience === "prospects"
          ? "prospect"
          : "",
    );
  }

  function clearFilters() {
    setFilters((current) => ({
      ...emptyStudioFilters,
      fictional: current.fictional,
    }));
  }

  async function copyText(
    text: string,
    description: string,
    key: string,
  ) {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setCopyMessage(`Copied successfully. ${description}.`);
    } catch {
      setCopiedKey("");
      setCopyMessage(`Could not copy. ${description}. Copy manually: ${text}`);
    }
  }

  const selectOptions = (values: readonly string[]) =>
    values.map((value) => [value, label(value)] as const);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f4f1e8] text-stone-900 dark:bg-[#111713] dark:text-stone-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[32rem] rounded-full bg-[#d9c59d]/30 blur-3xl dark:bg-[#8c6a3d]/10"
      />
      <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-5 dark:border-white/15">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-2 bg-emerald-700 dark:bg-emerald-400"
            />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-600 dark:text-stone-300">
              Internal workspace
            </span>
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400">
            {label(deploymentInfo.environment)} environment
          </span>
        </header>

        <section className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7a4e28] dark:text-[#d7c7a4]">
              One application, every prospect
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[-0.04em] text-balance text-stone-950 dark:text-white sm:text-6xl">
              Demo Management Studio
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-600 dark:text-stone-300 sm:text-lg">
              Review, organize, and share every listed local-business concept
              from the generated registry.
            </p>
          </div>
          <div className="border-l-2 border-[#7a4e28] pl-5 dark:border-[#d7c7a4]">
            <strong className="block text-5xl font-semibold tabular-nums tracking-tight text-stone-950 dark:text-white">
              {summary.total}
            </strong>
            <span className="mt-1 block text-sm text-stone-600 dark:text-stone-300">
              listed {summary.total === 1 ? "demo" : "demos"}
            </span>
          </div>
        </section>

        <aside
          aria-labelledby="privacy-warning"
          className="border border-rose-300 bg-rose-50 px-5 py-4 text-rose-950 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100"
        >
          <h2 id="privacy-warning" className="text-sm font-semibold">
            Internal-use warning
          </h2>
          <p className="mt-1 text-sm leading-6">
            This management Studio is not private authentication. Do not place
            confidential prospect notes, customer data, credentials, or
            unpublished personal information here.
          </p>
        </aside>

        <section
          aria-label="Studio summary"
          className="py-8"
        >
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            <SummaryTile name="Total" value={summary.total} />
            <SummaryTile name="Enabled" value={summary.enabled} />
            <SummaryTile name="Draft" value={summary.draft} />
            <SummaryTile name="Ready" value={summary.ready} />
            <SummaryTile name="Contacted" value={summary.contacted} />
            <SummaryTile name="Interested" value={summary.interested} />
            <SummaryTile name="Converted" value={summary.converted} />
            <SummaryTile
              name="Rejected / archived"
              value={summary.rejectedOrArchived}
            />
          </dl>
          {summary.byPreset.length > 0 && (
            <div className="mt-3">
              <CountGroup
                title="Counts by industry preset"
                counts={summary.byPreset}
              />
            </div>
          )}
        </section>

        <section
          aria-labelledby="deployment-information"
          className="grid gap-5 border border-stone-300 bg-[#25352b] p-5 text-stone-100 dark:border-white/15 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.55fr)]"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d7c7a4]">
              Deployment information
            </p>
            <h2
              id="deployment-information"
              className="mt-2 text-2xl font-semibold tracking-tight text-white"
            >
              All demos are published through one Vercel project.
            </h2>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Project", deploymentInfo.projectName],
                ["Environment", label(deploymentInfo.environment)],
                ["Current host", currentHost || "Unavailable"],
                [
                  "Production host",
                  deploymentInfo.productionHostname ||
                    resolvedProductionHost ||
                    "Unavailable",
                ],
                ["Git commit", deploymentInfo.shortCommitSha || "Unavailable"],
                ["Demos included", String(includedDemoCount)],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-xs uppercase tracking-wider text-stone-300">
                    {term}
                  </dt>
                  <dd className="mt-1 break-all font-semibold text-white">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs text-stone-300">
              Build generated{" "}
              <time dateTime={deploymentInfo.buildTimestamp}>
                {deploymentInfo.buildTimestamp}
              </time>
            </p>
          </div>
          <div className="border border-white/15 bg-black/15 p-4">
            <h3 className="text-sm font-semibold text-white">
              Open Vercel Dashboard
            </h3>
            <p className="mt-2 text-xs leading-5 text-stone-300">
              Run this from the linked repository. The CLI discovers the
              authenticated account and project scope.
            </p>
            <code className="mt-4 block overflow-x-auto bg-black/30 p-3 text-xs text-stone-100">
              npx vercel@latest open
            </code>
            <div className="mt-3">
              <CopyButton
                text="npx vercel@latest open"
                description="Copy Vercel Dashboard command"
                copyKey="vercel:open"
                copiedKey={copiedKey}
                onCopy={copyText}
              >
                Copy dashboard command
              </CopyButton>
            </div>
          </div>
        </section>

        {!resolvedProductionUrl && (
          <p className="mt-4 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100">
            Stable production links are unavailable in this environment.
            Current links still use this browser&apos;s origin.
          </p>
        )}

        <section aria-labelledby="configured-demos" className="py-10 sm:py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                Current work
              </p>
              <h2
                id="configured-demos"
                className="mt-2 text-2xl font-semibold tracking-tight text-stone-950 dark:text-white sm:text-3xl"
              >
                Configured demos
              </h2>
            </div>
            <p
              className="text-sm text-stone-500 dark:text-stone-400"
              aria-live="polite"
            >
              {visible.length} of {audienceBusinesses.length} shown
            </p>
          </div>

          {listed.length > 0 && (
            <div className="mb-7 border border-stone-200 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div
                className="mb-4 flex flex-wrap gap-2 border-b border-stone-200 pb-4 dark:border-white/10"
                role="group"
                aria-label="Demo audience"
              >
                {(["prospects", "templates", "all"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`${secondaryButtonClass} ${
                      audience === option
                        ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950"
                        : ""
                    }`}
                    aria-pressed={audience === option}
                    onClick={() => chooseAudience(option)}
                  >
                    {label(option)} ({audienceCounts[option]})
                  </button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300 sm:col-span-2">
                  Search by name or slug
                  <input
                    className={controlClass}
                    type="search"
                    value={filters.query}
                    placeholder="Name or slug"
                    onChange={(event) =>
                      setFilter("query", event.currentTarget.value)
                    }
                  />
                </label>
                <FilterSelect
                  name="Status"
                  value={filters.status}
                  options={selectOptions(options.statuses)}
                  onChange={(value) => setFilter("status", value)}
                />
                <FilterSelect
                  name="Business type"
                  value={filters.businessType}
                  options={selectOptions(options.types)}
                  onChange={(value) => setFilter("businessType", value)}
                />
                <FilterSelect
                  name="Industry preset"
                  value={filters.industryPreset}
                  options={selectOptions(options.presets)}
                  onChange={(value) => setFilter("industryPreset", value)}
                />
                <FilterSelect
                  name="Layout"
                  value={filters.layoutPreset}
                  options={selectOptions(options.layouts)}
                  onChange={(value) => setFilter("layoutPreset", value)}
                />
                <FilterSelect
                  name="Theme"
                  value={filters.theme}
                  options={selectOptions(options.themes)}
                  onChange={(value) => setFilter("theme", value)}
                />
                <FilterSelect
                  name="Content"
                  value={filters.fictional}
                  options={[
                    ["fictional", "Fictional sample"],
                    ["prospect", "Prospect concept"],
                  ]}
                  onChange={(value) =>
                    setFilter(
                      "fictional",
                      value as StudioFilters["fictional"],
                    )
                  }
                />
                <FilterSelect
                  name="Availability"
                  value={filters.enabled}
                  options={[
                    ["enabled", "Enabled"],
                    ["disabled", "Disabled"],
                  ]}
                  onChange={(value) =>
                    setFilter("enabled", value as StudioFilters["enabled"])
                  }
                />
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-stone-200 pt-4 dark:border-white/10">
                <label className="grid min-w-52 gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                  Sort
                  <select
                    className={controlClass}
                    value={sort}
                    onChange={(event) =>
                      setSort(event.currentTarget.value as StudioSort)
                    }
                  >
                    <option value="recent">Recently updated</option>
                    <option value="name">Name</option>
                    <option value="status">Status</option>
                    <option value="type">Business type</option>
                  </select>
                </label>
                <div className="flex flex-wrap gap-2">
                  {filtered && (
                    <button
                      type="button"
                      className={secondaryButtonClass}
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  )}
                  <div
                    className="flex"
                    role="group"
                    aria-label="Demo display view"
                  >
                    {(["cards", "table"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`${secondaryButtonClass} -ml-px first:ml-0 ${
                          view === option
                            ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950"
                            : ""
                        }`}
                        aria-pressed={view === option}
                        onClick={() => chooseView(option)}
                      >
                        {label(option)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {visible.length ? (
            view === "cards" ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((business) => (
                  <DemoCard
                    key={business.slug}
                    business={business}
                    currentOrigin={currentOrigin}
                    productionUrl={resolvedProductionUrl}
                    copiedKey={copiedKey}
                    onCopy={copyText}
                  />
                ))}
              </div>
            ) : (
              <DemoTable
                businesses={visible}
                currentOrigin={currentOrigin}
                productionUrl={resolvedProductionUrl}
                copiedKey={copiedKey}
                onCopy={copyText}
              />
            )
          ) : (
            <EmptyState
              filtered={filtered}
              onClear={clearFilters}
            />
          )}

          <p
            className="mt-4 break-words text-sm text-stone-600 dark:text-stone-300"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {copyMessage}
          </p>
        </section>

        <aside
          aria-labelledby="approval-warning"
          className="border border-amber-300 bg-amber-50 px-5 py-4 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <h2 id="approval-warning" className="text-sm font-semibold">
            Owner approval is required
          </h2>
          <p className="mt-1 text-sm leading-6 text-amber-900/80 dark:text-amber-100/75">
            Use only verified business details and licensed or owner-supplied
            media. Never copy reviews, menus, logos, or photos from third-party
            platforms.
          </p>
        </aside>
      </div>
    </main>
  );
}
