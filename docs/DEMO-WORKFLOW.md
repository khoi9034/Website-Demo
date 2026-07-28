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

Before presentation or handoff:

```bash
npm run lint
npm run typecheck
npm test
npm run demo:validate
npm run build
```

Do not present a route with broken checks, missing disclosures, unlicensed media, copied reviews, unsupported claims, or dead actions.
