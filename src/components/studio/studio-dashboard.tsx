import Link from "next/link";
import type { RestaurantConfig } from "@/lib/restaurant-schema";

type StudioRestaurant = Pick<
  RestaurantConfig,
  "slug" | "name" | "cuisine" | "theme" | "status" | "updatedAt"
>;

const statusStyles: Record<RestaurantConfig["status"], string> = {
  draft: "border-stone-300 bg-stone-100 text-stone-700 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200",
  ready: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  contacted: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200",
  interested: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
  rejected: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200",
  converted: "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-200",
};

function DemoCard({ restaurant }: { restaurant: StudioRestaurant }) {
  return (
    <article className="group flex min-h-72 flex-col border border-stone-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center bg-[#25352b] text-sm font-semibold tracking-[0.14em] text-[#f4f1e8] dark:bg-[#d7c7a4] dark:text-[#18211c]"
        >
          {restaurant.name
            .split(" ")
            .slice(0, 2)
            .map((word) => word[0])
            .join("")}
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize tracking-wide ${statusStyles[restaurant.status]}`}
        >
          {restaurant.status}
        </span>
      </div>

      <div className="mt-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
          {restaurant.cuisine}
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
          {restaurant.name}
        </h3>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-stone-200 py-4 text-sm dark:border-white/10">
        <div>
          <dt className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Theme
          </dt>
          <dd className="mt-1 font-medium capitalize text-stone-800 dark:text-stone-200">
            {restaurant.theme}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Updated
          </dt>
          <dd className="mt-1 font-medium text-stone-800 dark:text-stone-200">
            <time dateTime={restaurant.updatedAt}>{restaurant.updatedAt}</time>
          </dd>
        </div>
      </dl>

      <Link
        href={`/demo/${restaurant.slug}`}
        className="mt-5 inline-flex min-h-11 items-center justify-between gap-3 font-semibold text-[#25352b] outline-none transition hover:text-[#7a4e28] focus-visible:ring-2 focus-visible:ring-[#7a4e28] focus-visible:ring-offset-4 dark:text-[#e8ddc3] dark:hover:text-white dark:focus-visible:ring-[#d7c7a4] dark:focus-visible:ring-offset-[#111713]"
        aria-label={`Open ${restaurant.name} demo`}
      >
        Open demo
        <span aria-hidden="true" className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none">
          ↗
        </span>
      </Link>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.03]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
        No demos configured
      </p>
      <h3 className="mt-3 text-2xl font-semibold tracking-tight text-stone-950 dark:text-stone-50">
        Create the first restaurant concept
      </h3>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-stone-600 dark:text-stone-300">
        The generator creates one validated configuration and one isolated
        media folder. It will never overwrite an existing slug.
      </p>
      <code className="mt-6 inline-block max-w-full overflow-x-auto bg-stone-900 px-4 py-3 text-left text-xs text-stone-100">
        npm run demo:new -- --slug sample-cafe --name &quot;Sample
        Cafe&quot; --cuisine Cafe --theme warm
      </code>
    </div>
  );
}

export function StudioDashboard({
  restaurants,
}: {
  restaurants: readonly StudioRestaurant[];
}) {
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
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-balance text-stone-950 dark:text-white sm:text-6xl">
              Restaurant Demo Studio
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-600 dark:text-stone-300 sm:text-lg">
              Create polished prospect concepts from one shared application.
              Each restaurant stays isolated to a validated configuration and
              its own media folder.
            </p>
          </div>

          <div className="border-l-2 border-[#7a4e28] pl-5 dark:border-[#d7c7a4]">
            <strong className="block text-5xl font-semibold tabular-nums tracking-tight text-stone-950 dark:text-white">
              {restaurants.length}
            </strong>
            <span className="mt-1 block text-sm text-stone-600 dark:text-stone-300">
              configured {restaurants.length === 1 ? "demo" : "demos"}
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
              Use only licensed or owner-supplied imagery and verified business
              details. Do not copy reviews, menus, logos, or photos from
              third-party platforms.
            </p>
          </div>
        </aside>

        <section aria-labelledby="configured-demos" className="py-12 sm:py-16">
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
            <span className="text-sm text-stone-500 dark:text-stone-400">
              Routes are generated from validated content
            </span>
          </div>

          {restaurants.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {restaurants.map((restaurant) => (
                <DemoCard key={restaurant.slug} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <EmptyState />
          )}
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
                Create, customize, remove.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-stone-600 dark:text-stone-300">
                Shared components stay untouched. Prospect-specific files can
                be removed together when a concept is declined.
              </p>
            </div>

            <ol className="grid gap-px overflow-hidden border border-stone-300 bg-stone-300 dark:border-white/15 dark:bg-white/15 sm:grid-cols-3">
              <li className="min-w-0 bg-[#faf8f3] p-5 dark:bg-[#18211c]">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  01 / Create
                </span>
                <p className="mt-3 text-sm leading-6 text-stone-700 dark:text-stone-200">
                  Generate a validated starter and isolated media directory.
                </p>
                <code className="mt-4 block max-w-full overflow-x-auto text-xs leading-5 text-[#7a4e28] dark:text-[#d7c7a4]">
                  npm run demo:new -- --slug pho-88 --name &quot;Pho
                  88&quot; --cuisine Vietnamese --theme heritage
                </code>
              </li>
              <li className="min-w-0 bg-[#faf8f3] p-5 dark:bg-[#18211c]">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  02 / Customize
                </span>
                <p className="mt-3 text-sm leading-6 text-stone-700 dark:text-stone-200">
                  Edit one config, add approved media, then verify every action.
                </p>
                <code className="mt-4 block max-w-full overflow-x-auto text-xs leading-5 text-[#7a4e28] dark:text-[#d7c7a4]">
                  npm run demo:list
                </code>
              </li>
              <li className="min-w-0 bg-[#faf8f3] p-5 dark:bg-[#18211c]">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  03 / Remove
                </span>
                <p className="mt-3 text-sm leading-6 text-stone-700 dark:text-stone-200">
                  Preview exact targets; delete only with the confirmation flag.
                </p>
                <code className="mt-4 block max-w-full overflow-x-auto text-xs leading-5 text-[#7a4e28] dark:text-[#d7c7a4]">
                  npm run demo:remove -- --slug pho-88
                </code>
              </li>
            </ol>
          </div>

          <p className="mt-5 text-xs leading-5 text-stone-500 dark:text-stone-400">
            Removal is a dry run until <code>--confirm</code> is supplied.
            Review <code>docs/DEMO-WORKFLOW.md</code> in the repository for the
            full checklist.
          </p>
        </section>
      </div>
    </main>
  );
}
