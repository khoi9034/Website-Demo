# Deployment

## One Vercel project

Import this repository into one Vercel project:

- Framework: Next.js
- Root directory: repository root
- Install command: `npm install`
- Build command: `npm run build`
- Output: Next.js default
- Required environment variables: none

One deployment serves the Studio and every enabled `/demo/[slug]` route. Do not create a project per prospect.

## Demo visibility

`studioVisibility: "unlisted"` removes an enabled demo from the Studio but keeps its direct route. It is not private. Disabled demos do not render.

Every Studio/demo page uses `noindex, nofollow`, and `robots.txt` disallows crawling. The sitemap intentionally advertises no routes. Search controls are advisory, not authentication: anyone with a deployed URL can visit it. Do not place secrets, private notes, customer submissions, or confidential discussions in configs.

## Before deployment

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run demo:validate
npm run build
```

Confirm content ownership, factual accuracy, owner approval, safe external links, and mobile behavior. A `ready` status means ready to present, not approved for official publication.

## Client conversion

After a prospect becomes a client, obtain approval, replace sample content and media, reverify actions, and decide whether the official site should remain in this project or receive its own production repository/domain. Configure the client domain only after that decision. Remove the concept disclosure and indexing restrictions only when the owner authorizes the official launch.
