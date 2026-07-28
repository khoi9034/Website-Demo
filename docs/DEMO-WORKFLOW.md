# One-hour restaurant demo workflow

This checklist keeps each prospect demo focused, verifiable, and easy to remove. Do not let the time box justify copying protected content or publishing unverified claims.

## 0–10 minutes: research public facts

- Record only factual business details needed for the concept: name, cuisine, public contact information, address, service options, and published hours.
- Note the source and date checked outside the repository.
- Treat prices, menus, hours, and service availability as unverified until the owner confirms them.
- Do not download reviews, photos, logos, menu descriptions, or social posts.

## 10–18 minutes: create the configuration

Use a lowercase, hyphenated slug:

```bash
npm run demo:new -- --slug pho-88 --name "Pho 88" --cuisine "Vietnamese" --theme heritage
```

Open the generated file in `src/content/restaurants/`, keep its status as `draft`, and fill only fields supported by reliable information. Confirm the route appears in `npm run demo:list`.

## 18–28 minutes: add licensed or approved media

- Ask the owner for original files or written permission.
- Save only restaurant-specific media in `public/restaurants/[slug]/`.
- Resize and optimize images before adding them.
- Write meaningful alt text describing the image’s purpose and visible subject.
- Use the neutral shared placeholders when rights or subject matter are uncertain.

Never copy assets from Yelp, Google, Facebook, Instagram, delivery platforms, search results, or another website.

## 28–36 minutes: customize the key message

- Write an original headline and short supporting paragraph.
- Feature the restaurant’s strongest verifiable differentiator.
- Keep the unofficial-concept disclosure visible.
- Choose only useful sections; leave unsupported sections hidden.
- Label placeholder or fictional material clearly.
- Never invent awards, reviews, history, ownership, sourcing claims, or popularity metrics.

## 36–43 minutes: verify conversion links

Test every visible action:

- Phone links open the correct `tel:` number.
- Email links use the correct `mailto:` address.
- Directions point to the intended address.
- Order, reservation, and catering links reach the correct destination.
- External links open safely in a new tab where appropriate.
- Missing actions are hidden rather than linked to `#`.

Check the hours, holiday notice, address, price range, and menu details one more time.

## 43–50 minutes: test mobile

Start the site with `npm run dev` and inspect `/demo/[slug]` at approximately 320, 390, 768, and 1440 pixels wide.

- Open and close the mobile navigation with keyboard and touch.
- Switch menu categories.
- Test sticky mobile actions.
- Tab through all controls and confirm visible focus.
- Check for horizontal overflow, clipped headings, layout shift, broken images, or empty sections.
- Enable reduced motion and verify the page remains usable.

## 50–55 minutes: present the private demo

- Keep the restaurant status at `draft` until your own checks pass, then set it to `ready`.
- Share the unguessable/private context directly with the intended prospect.
- Explain that the route is an unofficial discussion concept, not a live official website.
- Identify every placeholder and every detail awaiting owner verification.
- Record requested changes and approval separately; `noindex` does not provide authentication.

## 55–60 minutes: update status, convert, or remove

Use the status progression deliberately:

```text
draft → ready → contacted → interested → converted
                                  └────→ rejected
```

Update the configuration’s last-updated date whenever content changes.

If the prospect converts, replace remaining placeholders, secure explicit content approval, run the full validation suite, and plan the official deployment.

If the prospect rejects the concept, preview removal before deleting anything:

```bash
npm run demo:remove -- --slug pho-88
npm run demo:remove -- --slug pho-88 --confirm
```

Review `git diff` to confirm that only the selected configuration and media folder were removed.

## Final handoff check

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Do not present a route with failing checks, broken links, unlicensed media, unverified ownership claims, or an absent unofficial-concept notice.
