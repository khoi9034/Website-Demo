# Local Business Demo Studio

A single Next.js application for creating polished, private discussion concepts for restaurants, shops, service companies, and independent professionals. Each prospect is one validated configuration plus one isolated local-media folder; shared presets and sections render every `/demo/[slug]` route.

All included businesses are fictional. The Studio and every demo are `noindex, nofollow`.

## Repository boundary and migration

The repository belongs at `Websitedemo/website-demo`. Do not place application files or initialize Git in the parent `Websitedemo` folder, create a nested `website-demo/website-demo`, or create a second application for another industry.

This repository was renamed from `Website-Demo-Restaurant` to `Website-Demo`. Its canonical local checkout is `Websitedemo/website-demo`, and its canonical remote is `https://github.com/khoi9034/Website-Demo.git`. The existing restaurant system, including Lotus Table, was preserved as the `restaurant-hospitality` preset inside this single application; no second application or `other-websites` project is used.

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
src/content/businesses/          one TypeScript configuration per business
src/generated/business-registry.ts
                                 generated static import registry; never edit manually
src/lib/business-schema.ts       Zod validation and inferred TypeScript types
src/lib/businesses.ts            validated loader and route lookups
src/presets/industries.ts        business-type defaults and section recommendations
src/presets/layouts.ts           shared composition presets
src/lib/themes.ts                CSS-variable design tokens
public/businesses/[slug]/        media isolated to one business
public/demo-placeholders/        shared, honest sample artwork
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

For non-fictional demos, trust-sensitive facts are explicit: use `{ value, verified: true }` for `establishedYear`, `{ text, verified: true }` for an emergency-service note, and `verified: true` on financing or warranty callouts. Fictional starters may keep simple sample values.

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

Edit only the business configuration and its matching media folder. Keep the filename, configured slug, route, and folder identical. Use ISO dates (`YYYY-MM-DD`) and verify every visible fact and link.

Save original, licensed, or owner-approved media under `public/businesses/[slug]/`, optimize it as WebP or AVIF, and provide meaningful alt text. Reference it as `/businesses/[slug]/filename.webp`. Shared neutral placeholders may use `/demo-placeholders/`. Never copy search, review-platform, directory, competitor, or social-media images.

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

## Deployment

Use one Vercel project with the repository root, Next.js framework preset, `npm install`, and `npm run build`. No environment variables are required. See [Deployment](docs/DEPLOYMENT.md).

`noindex` and `robots.txt` reduce discovery; they are not authentication. Anyone with a deployed route can visit it. Do not publish a concept as an official site until the owner approves the facts, rights, outbound actions, and final content.

## Content ownership

Every demo must visibly retain:

> Unofficial website concept prepared for discussion. Content, services, pricing, imagery, credentials, and business details require owner approval before publication.

Use public facts only as research inputs, write original copy, label all fictional/sample pricing and media, and never fabricate reviews, results, credentials, licensing, insurance, warranties, inventory, or endorsement. Keep private prospect notes and customer inquiries outside this repository.

## Documentation

- [Demo workflow](docs/DEMO-WORKFLOW.md)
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
