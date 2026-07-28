"use client";

import Link from "next/link";
import { useState } from "react";

export type StudioBusiness = Readonly<{
  slug: string;
  name: string;
  businessType: string;
  industryPreset: string;
  layoutPreset: string;
  theme: string;
  status: string;
  lastUpdated: string;
  studioVisibility: "listed" | "unlisted";
  enabled: boolean;
}>;

function label(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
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

function unique(values: readonly string[]) {
  return [...new Set(values)].sort();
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
      className="border border-stone-200 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]"
      aria-label={title}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
        {title}
      </p>
      <dl className="mt-4 grid gap-2">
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

function DemoCard({
  business,
  copiedSlug,
  onCopy,
}: {
  business: StudioBusiness;
  copiedSlug?: string;
  onCopy: (business: StudioBusiness) => void;
}) {
  const route = `/demo/${business.slug}`;
  const configPath = `src/content/businesses/${business.slug}.ts`;
  const imagePath = `public/businesses/${business.slug}/`;

  return (
    <article className="group flex min-h-80 flex-col border border-stone-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center bg-[#25352b] text-sm font-semibold tracking-[0.14em] text-[#f4f1e8] dark:bg-[#d7c7a4] dark:text-[#18211c]"
        >
          {business.name
            .split(" ")
            .slice(0, 2)
            .map((word) => word[0])
            .join("")}
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${statusClasses(business.status)}`}
        >
          {label(business.status)}
        </span>
      </div>

      <div className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-stone-400">
          {label(business.businessType)}
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
          {business.name}
        </h3>
        <code className="mt-2 block break-all text-xs text-stone-500 dark:text-stone-400">
          {route}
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

      <div className="mt-4 space-y-1 text-xs leading-5 text-stone-500 dark:text-stone-400">
        <p>
          Config: <code className="break-all">{configPath}</code>
        </p>
        <p>
          Images: <code className="break-all">{imagePath}</code>
        </p>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
        <Link
          href={route}
          className="inline-flex min-h-11 flex-1 items-center justify-center bg-[#25352b] px-4 text-sm font-semibold text-white outline-none transition hover:bg-[#17251c] focus-visible:ring-2 focus-visible:ring-[#7a4e28] focus-visible:ring-offset-4 dark:bg-[#d7c7a4] dark:text-[#18211c]"
          aria-label={`Open ${business.name} demo`}
        >
          Open demo
        </Link>
        <button
          type="button"
          className="min-h-11 border border-stone-300 px-4 text-sm font-semibold text-stone-700 transition hover:border-stone-500 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-[#7a4e28] focus-visible:ring-offset-4 dark:border-white/20 dark:text-stone-200 dark:hover:border-white/40 dark:hover:text-white"
          onClick={() => onCopy(business)}
          aria-label={`Copy route for ${business.name}`}
        >
          {copiedSlug === business.slug ? "Copied" : "Copy route"}
        </button>
      </div>
    </article>
  );
}

function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <div className="border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.03]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
        {filtered ? "No matching demos" : "No demos configured"}
      </p>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
        {filtered ? "Try a broader search or filter." : "Create the first concept."}
      </h3>
      {!filtered && (
        <code className="mt-6 inline-block max-w-full overflow-x-auto bg-stone-900 px-4 py-3 text-left text-xs text-stone-100">
          npm run demo:new -- --slug sample-business --name &quot;Sample
          Business&quot; --type other
        </code>
      )}
    </div>
  );
}

export function StudioDashboard({
  businesses,
}: {
  businesses: readonly StudioBusiness[];
}) {
  const listed = businesses
    .filter(
      (business) =>
        business.enabled && business.studioVisibility === "listed",
    )
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [preset, setPreset] = useState("");
  const [theme, setTheme] = useState("");
  const [status, setStatus] = useState("");
  const [copiedSlug, setCopiedSlug] = useState<string>();
  const [copyMessage, setCopyMessage] = useState("");
  const filters = {
    types: unique(listed.map((item) => item.businessType)),
    presets: unique(listed.map((item) => item.industryPreset)),
    themes: unique(listed.map((item) => item.theme)),
    statuses: unique(listed.map((item) => item.status)),
  };
  const needle = query.trim().toLowerCase();
  const visible = listed.filter(
    (business) =>
      (!needle ||
        [
          business.name,
          business.slug,
          business.businessType,
          business.industryPreset,
          business.layoutPreset,
          business.theme,
          business.status,
        ].some((value) => value.toLowerCase().includes(needle))) &&
      (!type || business.businessType === type) &&
      (!preset || business.industryPreset === preset) &&
      (!theme || business.theme === theme) &&
      (!status || business.status === status),
  );
  const statusCounts = unique(listed.map((item) => item.status)).map(
    (name) =>
      [name, listed.filter((item) => item.status === name).length] as const,
  );
  const presetCounts = unique(listed.map((item) => item.industryPreset)).map(
    (name) =>
      [
        name,
        listed.filter((item) => item.industryPreset === name).length,
      ] as const,
  );
  const filtered = Boolean(query || type || preset || theme || status);

  async function copyRoute(business: StudioBusiness) {
    const route = `/demo/${business.slug}`;
    try {
      await navigator.clipboard.writeText(route);
      setCopiedSlug(business.slug);
      setCopyMessage(`Copied ${route}`);
    } catch {
      setCopiedSlug(undefined);
      setCopyMessage(`Could not copy. Route: ${route}`);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f4f1e8] text-stone-900 dark:bg-[#111713] dark:text-stone-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[32rem] rounded-full bg-[#d9c59d]/30 blur-3xl dark:bg-[#8c6a3d]/10"
      />
      <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
        <header className="flex items-center justify-between gap-4 border-b border-stone-300 pb-5 dark:border-white/15">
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
            Demo inventory
          </span>
        </header>

        <section className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#7a4e28] dark:text-[#d7c7a4]">
              Build once, personalize quickly
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-[-0.04em] text-balance text-stone-950 dark:text-white sm:text-6xl">
              Local Business Demo Studio
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-600 dark:text-stone-300 sm:text-lg">
              Create polished prospect concepts from one shared application.
              Each business stays isolated to a validated configuration and
              its own image folder.
            </p>
          </div>
          <div className="border-l-2 border-[#7a4e28] pl-5 dark:border-[#d7c7a4]">
            <strong className="block text-5xl font-semibold tabular-nums tracking-tight text-stone-950 dark:text-white">
              {listed.length}
            </strong>
            <span className="mt-1 block text-sm text-stone-600 dark:text-stone-300">
              listed {listed.length === 1 ? "demo" : "demos"}
            </span>
          </div>
        </section>

        <aside
          aria-labelledby="approval-warning"
          className="border border-amber-300 bg-amber-50 px-5 py-4 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-100 sm:flex sm:items-start sm:gap-4"
        >
          <span aria-hidden="true" className="font-semibold">
            !
          </span>
          <div>
            <h2 id="approval-warning" className="text-sm font-semibold">
              Owner approval is required
            </h2>
            <p className="mt-1 text-sm leading-6 text-amber-900/80 dark:text-amber-100/75">
              Use only verified business details and licensed or owner-supplied
              media. Never copy reviews, menus, logos, or photos from
              third-party platforms.
            </p>
          </div>
        </aside>

        {listed.length > 0 && (
          <section
            aria-label="Inventory summary"
            className="grid gap-4 py-8 sm:grid-cols-2"
          >
            <CountGroup title="By status" counts={statusCounts} />
            <CountGroup title="By industry preset" counts={presetCounts} />
          </section>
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
              {visible.length} of {listed.length} shown
            </p>
          </div>

          {listed.length > 0 && (
            <div className="mb-7 grid gap-3 border border-stone-200 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.04] sm:grid-cols-2 lg:grid-cols-5">
              <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300 sm:col-span-2 lg:col-span-1">
                Search
                <input
                  className="min-h-11 w-full border border-stone-300 bg-white px-3 text-sm font-normal normal-case tracking-normal outline-none focus-visible:ring-2 focus-visible:ring-[#7a4e28] dark:border-white/20 dark:bg-[#18211c]"
                  type="search"
                  value={query}
                  placeholder="Name or slug"
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </label>
              {[
                ["Type", type, setType, filters.types],
                ["Preset", preset, setPreset, filters.presets],
                ["Theme", theme, setTheme, filters.themes],
                ["Status", status, setStatus, filters.statuses],
              ].map(([name, value, setter, options]) => (
                <label
                  className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300"
                  key={name as string}
                >
                  {name as string}
                  <select
                    className="min-h-11 w-full border border-stone-300 bg-white px-3 text-sm font-normal normal-case tracking-normal outline-none focus-visible:ring-2 focus-visible:ring-[#7a4e28] dark:border-white/20 dark:bg-[#18211c]"
                    value={value as string}
                    onChange={(event) =>
                      (setter as (next: string) => void)(
                        event.currentTarget.value,
                      )
                    }
                  >
                    <option value="">All</option>
                    {(options as readonly string[]).map((option) => (
                      <option key={option} value={option}>
                        {label(option)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}

          {visible.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((business) => (
                <DemoCard
                  key={business.slug}
                  business={business}
                  copiedSlug={copiedSlug}
                  onCopy={copyRoute}
                />
              ))}
            </div>
          ) : (
            <EmptyState filtered={filtered} />
          )}
          <p className="sr-only" role="status">
            {copyMessage}
          </p>
        </section>

        <section
          aria-labelledby="workflow"
          className="border-t border-stone-300 py-12 dark:border-white/15 sm:py-16"
        >
          <div className="grid gap-8 lg:grid-cols-[0.65fr_1.35fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7a4e28] dark:text-[#d7c7a4]">
                Safe workflow
              </p>
              <h2
                id="workflow"
                className="mt-3 text-3xl font-semibold tracking-tight text-stone-950 dark:text-white"
              >
                Create, validate, remove.
              </h2>
            </div>
            <div className="grid gap-3 text-xs text-stone-100 sm:grid-cols-3">
              <code className="min-w-0 overflow-x-auto bg-stone-900 p-4">
                npm run demo:new -- --slug sample-business --name
                &quot;Sample Business&quot; --type other
              </code>
              <code className="min-w-0 overflow-x-auto bg-stone-900 p-4">
                npm run demo:validate
              </code>
              <code className="min-w-0 overflow-x-auto bg-stone-900 p-4">
                npm run demo:remove -- --slug sample-business
              </code>
            </div>
          </div>
          <p className="mt-5 text-xs leading-5 text-stone-500 dark:text-stone-400">
            Removal is a dry run until <code>--confirm</code> is supplied.
          </p>
        </section>
      </div>
    </main>
  );
}
