# Repeatable demo workflow

Use this 30–60 minute process for every prospect. A tight time box never justifies copied media, unverified claims, or publishing without approval.

1. **Verify the need.** Confirm the prospect does not already control a website that solves the same problem.
2. **Research basic public facts only.** Record contact details, address, hours, and offered services or products; keep source notes outside this public repository.
3. **Create the configuration.** Run `npm run demo:new -- --slug example-business --name "Example Business" --type other`.
4. **Select the industry preset.** Keep the type default unless another preset better matches the real conversion path.
5. **Select the layout and theme.** Choose composition for the industry, not merely a favorite color.
6. **Identify the strongest conversion action.** Prefer one verifiable next step such as call, directions, booking, order, quote, or consultation.
7. **Add verified content only.** Include only confirmed services, products, menu items, prices, hours, credentials, and business facts.
8. **Use safe placeholders.** Mark fictional copy, sample prices, and sample media; hide sections that would mislead.
9. **Add approved media.** Use original, licensed, or owner-approved files in `public/businesses/[slug]/`.
10. **Verify actions.** Test phone, text, email, directions, ordering, booking, quote, estimate, consultation, menu, and external links that appear.
11. **Test mobile presentation.** Check approximately 320, 390, 768, and 1440 pixels; test navigation, sticky actions, forms, FAQs, category controls, focus, reduced motion, and overflow.
12. **Present the private concept.** Explain that the route is an unofficial discussion aid and that `noindex` is not access control.
13. **Ask what the owner wants changed.** Record feedback and approval privately, never in a public config.
14. **Update status.** Use the configured lifecycle and refresh `lastUpdated`.
15. **Convert or remove safely.** Replace placeholders and secure approval for a client launch, or preview and confirm removal:

```bash
npm run demo:remove -- --slug example-business
npm run demo:remove -- --slug example-business --confirm
```

## Prospect concepts and fictional templates

The Studio defaults to Prospects so real-business review work is immediately visible. Templates keeps the six fictional starters available for reuse; All combines both groups. A real prospect uses `fictional: false`, `public-facts-owner-confirmation-required`, a concept-positioning value, and a validated proposed palette with `public-signage`, `existing-public-branding`, or `industry-fallback` provenance. Do not mark a palette or business fact owner-confirmed without direct approval.

Perform a bounded public check before editing: corroborate address and phone with two current sources when possible, include hours only when two reasonably current sources agree, and inspect current signage only to choose a conservative proposed palette. Record source notes outside the browser bundle. When sources conflict, omit the public value and flag owner confirmation rather than guessing.

Odalys is an alternative redesign because an existing public website was verified; never describe it as having no website or criticize its current presence. Preserve `Quiceaneras Dresses` as the requested public-listing spelling and retain its owner-name-confirmation flag. Current naming conflicts for Uptown Grill Food Truck and B & K Beauty 5465 are also owner-confirmation items.

## Shared static imagery

Prospects reference the typed manifest in `src/content/media/shared-media.ts`, which resolves reusable generated WebP packs under `public/demo-media/photoreal/`. The abstract SVG packs under `public/demo-placeholders/shared/` remain reusable fallbacks. Every alt description begins with `Sample concept image:` and every visual is presented as generated sample media, not as the prospect’s real food, store, staff, products, vehicles, inventory, or completed work. Do not download public photos or logos. Add owner-approved media to the matching `public/businesses/[slug]/` folder later.

## One-project publishing

The generated registry statically publishes every enabled route through the single `website-demo` Vercel project. One push to `main` creates one production build containing the Studio, all prospects, and all templates. Never create a project or deployment per prospect; after the Git-triggered deployment appears, inspect and reuse it rather than starting a duplicate.

Before presentation or handoff:

```bash
npm run lint
npm run typecheck
npm test
npm run demo:validate
npm run build
```

Do not present a route with broken checks, missing disclosures, unlicensed media, copied reviews, unsupported claims, or dead actions.
