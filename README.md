# Local Business Demo Studio

A single Next.js application for creating polished internal-review concepts for restaurants, shops, service companies, and independent professionals. Each demo is one validated configuration plus an isolated local-media folder; shared presets and sections render every `/demo/[slug]` route.

The included portfolio contains 18 public-fact prospect concepts and six fictional reusable templates. The Studio defaults to Prospects, while Templates and All keep the starter library accessible. The Studio and every demo are `noindex, nofollow`.

## Repository boundary and migration

The repository belongs at `WebsiteDemo/website-demo`. Do not place application files or initialize Git in the parent `WebsiteDemo` folder, create a nested `website-demo/website-demo`, or create a second application for another industry.

This repository was renamed from `Website-Demo-Restaurant` to `Website-Demo`. Its canonical local checkout is `WebsiteDemo/website-demo`, and its canonical remote is `https://github.com/khoi9034/Website-Demo.git`. The existing restaurant system, including Lotus Table, was preserved as the `restaurant-hospitality` preset inside this single application; no second application or `other-websites` project is used.

## Start locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open the Studio at [http://localhost:3000](http://localhost:3000) or Lotus Table at [http://localhost:3000/demo/lotus-table](http://localhost:3000/demo/lotus-table). No API keys, database, CMS, or environment variables are required.

Production checks:

```bash
npm run lint
npm run typecheck
npm test
npm run demo:validate
npm run build
npm start
```

## Architecture

```text
src/app/                         Studio, static demo route, metadata, robots, sitemap
src/components/                  shared layouts, sections, forms, and UI
src/content/businesses/          one registry entry per business
src/content/prospect-businesses.ts
                                 shared prospect configuration builder and public data
src/generated/business-registry.ts
                                 generated static import registry; never edit manually
src/lib/business-schema.ts       Zod validation and inferred TypeScript types
src/lib/businesses.ts            validated loader and route lookups
src/presets/industries.ts        business-type defaults and section recommendations
src/presets/layouts.ts           shared composition presets
src/lib/themes.ts                CSS-variable design tokens
public/businesses/[slug]/        media isolated to one business
public/demo-media/photoreal/     22 generated, shared sample photographs
public/demo-placeholders/shared/ 11 shared, repository-original sample-media packs
scripts/                         safe create, list, validate, remove, and registry tools
```

`generateStaticParams` builds enabled configurations from the generated registry. Unlisted demos retain direct routes but stay out of the Studio; disabled demos do not render. Missing optional content hides its section instead of producing an empty block.

## Configuration system

Every file in `src/content/businesses/` uses the common identity, contact, hours, hero, action, section, form, trust, and footer model plus one industry-specific content branch. Zod validates it at runtime, while `satisfies BusinessInput` gives immediate editor feedback.

Industry presets provide sensible section order, navigation, actions, form purpose, and empty states. Included presets are:

- `restaurant-hospitality`
- `auto-service`
- `beauty-wellness`
- `contractor-home-services`
- `retail-local-shop`
- `repair-alterations`
- `professional-services`
- `fitness-instruction`
- `custom-local-business`

Layouts are `hospitality`, `service-led`, `portfolio-led`, `storefront`, `professional`, and `program-led`. Themes are `heritage`, `warm`, `modern`, `bold`, `industrial`, `precision`, `luxury`, `editorial`, `friendly`, and `minimal`.

Sections use shared IDs with optional order, visibility, labels, headings, and variants. Actions are typed and support calls, text messages, email, directions, ordering, reservations, catering, appointments, quotes, estimates, consultations, product inquiries, stores, menus, galleries, and page-section targets. Invalid or missing actions do not render.

For non-fictional demos, `conceptPositioning`, `verificationStatus`, a validated five-color brand palette, and its source classification are required. Trust-sensitive facts stay explicit: use `{ value, verified: true }` for `establishedYear`, `{ text, verified: true }` for an emergency-service note, and `verified: true` on financing or warranty callouts. Fictional starters may keep simple sample values.

Forms support:

- `hidden`: renders nothing.
- `demo`: validates locally, stores nothing, and says no message was delivered.
- `mailto`: validates and opens a pre-addressed email draft.
- `external`: opens a configured safe external service without claiming an integration.

## Create a demo

```bash
npm run demo:new -- --slug el-nito-auto-repair --name "El Nito Auto Repair" --type auto-repair --preset auto-service --layout service-led --theme industrial
```

Only `--slug`, `--name`, and `--type` are required. The type supplies safe defaults when preset, layout, or theme are omitted. Add `--studio-visibility unlisted` when a direct route should not appear in the Studio.

The command rejects unsafe or duplicate slugs, creates:

```text
src/content/businesses/el-nito-auto-repair.ts
public/businesses/el-nito-auto-repair/
```

and regenerates the marked registry. It never overwrites another demo.

## Edit and add approved images

Edit only the business configuration and its matching media folder. The 18 bundled prospects use compact registry entries backed by `src/content/prospect-businesses.ts`; generated demos may remain self-contained. Keep the filename, configured slug, route, and folder identical. Use ISO dates (`YYYY-MM-DD`) and verify every visible fact and link.

Save original, licensed, or owner-approved media under `public/businesses/[slug]/`, optimize it as WebP or AVIF, and provide meaningful alt text. Reference it as `/businesses/[slug]/filename.webp`. Prospect concepts use the typed manifest in `src/content/media/shared-media.ts` and 22 generated sample photographs stored once under `public/demo-media/photoreal/`; the abstract SVG library remains available under `/demo-placeholders/shared/`. Generated media is not a photograph of any prospect, and every alt begins `Sample concept image:`. Never copy search, review-platform, directory, competitor, storefront, logo, or social-media images.

Run validation after every edit:

```bash
npm run demo:validate
```

## List, hide, and remove demos

```bash
npm run demo:list
```

To hide an enabled demo from the Studio while keeping its direct route, set `studioVisibility: "unlisted"`.

Removal is preview-only by default:

```bash
npm run demo:remove -- --slug el-nito-auto-repair
npm run demo:remove -- --slug el-nito-auto-repair --confirm
```

The preview names the business and exact repository-relative targets. Confirmed removal stages only that configuration and asset folder, updates the registry, and rolls back a failed pre-commit operation.

## Demo Management Studio

The root route reads the generated business registry and is the control panel for the single application. It defaults to the 18 Prospects and provides Prospects, Templates, and All views with derived counts and palette previews. It summarizes demo and sales statuses, shows non-secret deployment metadata, and supports registry-backed search, filtering, sorting, card/table views, current and production links, route/command copying, and repository-relative configuration and asset references. Listed demos appear in the Studio; unlisted enabled demos remain available only through their direct route; disabled demos do not render.

A **current link** uses the origin currently serving the Studio, so a preview Studio opens its matching preview demo. A **production link** uses the validated stable production hostname and is appropriate for prospect sharing. Production actions stay hidden when no safe production hostname is available.

The preferred view may be stored in the browser. No prospect notes, customer records, or credentials are stored there. The Studio deliberately has no deploy button: deployment credentials stay in the local CLI workflow.

## Deployment

Every enabled route is published together through the one existing Vercel project:

- Project: `website-demo`
- Project ID: `prj_5DhfsjBymFU5o1KLNwdA5wvn2XA9`
- Stable production URL: `https://website-demo-zeta-coral.vercel.app`
- Git production branch: `khoi9034/Website-Demo` `main`

All 24 routes publish together on each production build. Do not create a Vercel project per demo. Set up or verify the safe local link once:

```bash
npm run vercel:setup
```

The setup command first uses the existing Vercel CLI session. Otherwise it offers browser login (recommended), a masked process-only token prompt, or cancel. Never paste a Vercel token into Codex chat or a normal command. The token workflow neither prints nor persists the token; it clears and zeroes the in-memory conversion after the requested action.

The script discovers the authenticated scope through Vercel CLI output, finds the exact project ID, and refuses a wrong existing `.vercel/project.json`. `.vercel/` is ignored and must never be committed. If linking creates an OIDC `.env.local` that did not exist beforehand, setup removes it without reading it; a preexisting environment file is never deleted.

```bash
npm run vercel:whoami
npm run vercel:status
npm run vercel:open
npm run deploy:preview
npm run deploy:production
```

`deploy:preview` and `deploy:production` run validation, lint, type checking, tests, and a production build before any deployment. Production requires a clean `main` whose `HEAD` exactly matches freshly fetched `origin/main`; the script verifies this before and after the release gate. Git auto-deployment is preferred: after pushing, `deploy:production` waits a bounded interval for any production deployment with the same commit SHA, then inspects and reuses it instead of creating a duplicate. Only when none appears does the script offer the `y`/`yes` manual fallback, with one final Git and deployment recheck.

See [Deployment](docs/DEPLOYMENT.md) for receipts, smoke tests, troubleshooting, and the exact workflow.

`noindex` and `robots.txt` reduce discovery; they are not authentication. Anyone with a deployed route can visit it. Do not publish a concept as an official site until the owner approves the facts, rights, outbound actions, and final content.

## Content ownership

Every demo must visibly retain:

> Unofficial website concept prepared for discussion. Content, services, pricing, imagery, credentials, and business details require owner approval before publication.

Use public facts only as research inputs, write original copy, label all fictional/sample pricing and media, and never fabricate reviews, results, credentials, licensing, insurance, warranties, inventory, or endorsement. Keep private prospect notes and customer inquiries outside this repository.

## Documentation

- [Demo workflow](docs/DEMO-WORKFLOW.md)
- [Prospect demo matrix](docs/PROSPECT-DEMO-MATRIX.md)
- [Business types and defaults](docs/BUSINESS-TYPES.md)
- [Content and media rules](docs/CONTENT-GUIDELINES.md)
- [Five-minute owner presentation](docs/SALES-PRESENTATION.md)
- [Deployment](docs/DEPLOYMENT.md)

## Troubleshooting

- **A route returns 404:** confirm `enabled: true`, run `npm run demo:list`, verify the filename and slug match, and restart development after adding a file.
- **Validation reports a stale registry:** run `npm run demo:registry`; `dev` and `build` also regenerate it automatically.
- **An image is missing:** keep it below the matching `public/businesses/[slug]/` folder and use a `/businesses/[slug]/...` URL.
- **An action or section is absent:** add its valid target and required content; unsupported content intentionally auto-hides.
- **Removal refuses to run:** use a configured lowercase slug, inspect the preview, then add `--confirm`.
- **A build seems stale:** stop development, remove only `.next`, then rerun `npm run build`.
- **Vercel reports the wrong project:** stop. Do not accept project creation. Confirm this checkout, authenticate into the owning account, and run `npm run vercel:status`; the scripts require the exact project ID above.
- **Vercel cannot find the scope:** use `npm run vercel:whoami`, then `npm run vercel:setup`. The workflow discovers team scopes from authenticated CLI JSON and never guesses a dashboard slug.
