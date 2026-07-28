# Restaurant Demo Studio

A reusable Next.js factory for preparing private, personalized restaurant website concepts. One shared application renders every prospect from a validated configuration and a restaurant-specific media folder, so a demo can be created or removed without copying the application.

The included **Lotus Table** demo is fictional sample content. Every prospect route and the internal studio are marked `noindex, nofollow`.

## Project boundaries

This repository must remain at:

```text
Websitedemo/
└── restaurant-demo/       # this repository
```

Do not initialize Git in the parent `Websitedemo` folder or place project files there. Do not create a nested `restaurant-demo/restaurant-demo` folder. Restaurant-specific content belongs only in:

```text
src/content/restaurants/   # validated configuration
public/restaurants/[slug]/ # approved local media
```

The shared renderer, components, schemas, and theme presets stay in `src/app`, `src/components`, and `src/lib`.

## Quick start

Requirements: a current Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Open:

- Studio: [http://localhost:3000](http://localhost:3000)
- Fictional sample: [http://localhost:3000/demo/lotus-table](http://localhost:3000/demo/lotus-table)

No API keys, database, CMS, or environment variables are required.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Manage restaurant demos with:

```bash
npm run demo:list
npm run demo:new -- --slug pho-88 --name "Pho 88" --cuisine "Vietnamese" --theme heritage
npm run demo:remove -- --slug pho-88
npm run demo:remove -- --slug pho-88 --confirm
```

`demo:remove` is a dry run unless `--confirm` is present. It prints the exact restaurant configuration and media folder it will remove and never touches shared application files.

## How the shared architecture works

```text
src/app/page.tsx                 internal Demo Studio
src/app/demo/[slug]/             statically generated prospect routes
src/components/restaurant/       shared public sections and interactions
src/components/studio/           internal demo inventory
src/content/restaurants/         one configuration per restaurant
src/lib/restaurant-schema.ts     Zod validation and shared types
src/lib/restaurants.ts           validated configuration loader
src/lib/themes.ts                reusable visual presets
public/restaurants/[slug]/       restaurant-specific approved assets
public/demo-placeholders/        neutral shared placeholder artwork
scripts/                         safe create, list, and remove commands
docs/                            workflow and content-safety guidance
```

The dynamic route loads a configuration by slug, selects its theme preset, hides sections without usable content, and renders the same component system for every restaurant. Valid slugs are prebuilt with `generateStaticParams`; unknown slugs receive a not-found response.

## Create a demo

1. Run `demo:new` with a lowercase, hyphenated slug.
2. Edit the generated configuration in `src/content/restaurants/`.
3. Put owner-approved or properly licensed images in `public/restaurants/[slug]/`.
4. Reference images with public paths such as `/restaurants/pho-88/hero.webp`.
5. Verify all phone, email, directions, order, reservation, and catering links.
6. Review the result at `/demo/[slug]` on mobile and desktop.

The generator rejects invalid or duplicate slugs and never overwrites an existing restaurant. See [the one-hour workflow](docs/DEMO-WORKFLOW.md) for a repeatable production checklist.

## Edit a configuration

Restaurant files are TypeScript objects validated by Zod at load time. Start with identity, contact information, hours, hero copy, menu categories, and the desired theme (`heritage`, `modern`, `warm`, `bold`, or `minimal`). Optional actions and sections disappear automatically when their required content is absent.

Keep the route slug, configuration slug, and media folder name identical. Use ISO dates (`YYYY-MM-DD`) for the last-updated field. Run `npm run typecheck` after edits; run `npm test` when changing validation or management scripts.

## Add approved images

Prefer optimized WebP or AVIF files sized close to their displayed dimensions. Give every configured image accurate alt text, avoid text baked into images, and keep filenames short and descriptive.

```text
public/restaurants/pho-88/
├── hero.webp
├── dining-room.webp
└── dish-pho-dac-biet.webp
```

Do not copy images from search results, review sites, delivery platforms, or social media. Until usage rights are confirmed, keep the neutral placeholders and label the concept as sample content. More detail is in [the content guidelines](docs/CONTENT-GUIDELINES.md).

## Remove a rejected demo

First preview the exact deletion:

```bash
npm run demo:remove -- --slug pho-88
```

After checking the printed paths:

```bash
npm run demo:remove -- --slug pho-88 --confirm
```

Review `git diff` before committing. Removal should delete only that slug’s configuration and `public/restaurants/[slug]` folder.

## Production build and Vercel

Validate locally:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Push the repository to GitHub, import it into Vercel, keep the framework preset as Next.js, and deploy with the default build command. No environment variables are needed. Prospect links are intentionally excluded from search indexing, but `noindex` is not access control: share private demo URLs only with their intended recipients.

## Content ownership

Use public facts as research inputs, then write original copy. Never copy reviews, menu prose, photographs, logos, or other protected content from Yelp, Google, delivery services, social networks, or a restaurant’s existing site without permission. Verify menus, pricing, hours, and outbound links with the owner before publication. Keep the unofficial-concept disclosure visible until the owner approves the final site.

## Troubleshooting

- **A demo returns 404:** run `npm run demo:list`, confirm the slug matches the configuration filename, then restart the dev server after adding a new file.
- **Validation fails:** read the reported field path; check URL formats, required identity fields, hours, and duplicate slugs.
- **An image is missing:** confirm it is under `public/restaurants/[slug]/` and its configured path begins with `/restaurants/[slug]/`.
- **An action is absent:** add a valid URL and enable the corresponding section/action in the configuration.
- **A build uses stale output:** stop the dev server, delete only the local `.next` build cache, and run `npm run build` again.
- **Removal refuses to run:** use a configured slug, inspect the dry run, and add `--confirm` only when the listed targets are correct.
