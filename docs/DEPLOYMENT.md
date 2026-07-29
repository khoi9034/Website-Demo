# Deployment

## Fixed one-project architecture

This repository deploys only to the existing Vercel project:

- Project name: `website-demo`
- Project ID: `prj_5DhfsjBymFU5o1KLNwdA5wvn2XA9`
- Git repository: `khoi9034/Website-Demo`
- Production branch: `main`
- Stable production URL: `https://website-demo-zeta-coral.vercel.app`
- Framework: Next.js
- Root directory: repository root (`.`)
- Build command: `npm run build`

One production deployment includes the Studio and every enabled `/demo/[slug]` route. Never create a project or deployment target per prospect.

## Commands

Run these from the `website-demo` repository root:

```bash
npm run vercel:setup
npm run vercel:whoami
npm run vercel:status
npm run vercel:open
npm run deploy:preview
npm run deploy:production
```

`npx vercel@latest` is used internally, so no global Vercel installation is required.

## Authentication and safe linking

Run `npm run vercel:setup` once per checkout. It validates the Git root and canonical remote, then tries the existing Vercel CLI session. If no valid session exists, choose:

1. Browser login — recommended.
2. A masked Vercel access-token prompt for this PowerShell process only.
3. Cancel.

Never paste a Vercel token into Codex chat, a command argument, source code, an environment file, Git configuration, or a receipt. The masked path stores it only in `VERCEL_TOKEN` for the current PowerShell process while the requested action runs. Non-Vercel child commands, including the local build, do not inherit it. A `finally` block removes the variable, clears the plaintext reference, zeroes and frees the conversion buffer, and disposes the `SecureString`.

The setup workflow obtains team scopes from authenticated Vercel CLI JSON and searches them for the exact project ID. It does not hardcode or guess a team slug and never runs a project-create command. It links with the discovered `--scope` and exact `--project` ID.

An existing `.vercel/project.json` must contain both the expected project ID and name. A mismatch stops setup and deployment instead of silently relinking. `.vercel/` is ignored and must not be committed. When a first link creates `.env.local` and that file did not exist before the command, setup deletes the generated file without reading it. A preexisting `.env.local` is never deleted.

## Preview

```bash
npm run deploy:preview
```

The command verifies authentication, the discovered scope, and the exact local project link, then runs:

```bash
npm run demo:validate
npm run lint
npm run typecheck
npm test
npm run build
```

It deploys to the linked project, parses the CLI JSON for the preview URL, waits for Vercel inspection to report `READY`, and prints a receipt with environment, project name and ID, URL, status, Git SHA, and static demo-route count. A failed Vercel build requests its build logs.

## Production without duplicates

The Git integration already deploys pushes to `main`. Prefer:

```bash
git push origin main
npm run vercel:status
npm run deploy:production
```

Production refuses a dirty working tree, a branch other than `main`, or a local `HEAD` that differs from freshly fetched `origin/main`. It checks those conditions before the release gate and again afterward, so generated or concurrent changes cannot slip into a production deployment.

After the release gate, the command bounded-polls recent production deployments in the discovered scope. If any deployment has the local commit’s `githubCommitSha`, regardless of its current state, the script inspects that deployment and does not create a second one. It waits for an in-progress deployment, reuses a ready deployment, and shows build logs before stopping when that deployment failed or was cancelled.

If no matching Git deployment exists, the script asks:

```text
Deploy the linked website-demo project to PRODUCTION? [y/N]
```

Only `y` or `yes` continues. Before the manual fallback, the script verifies the clean synchronized Git state again and rechecks for a Git-triggered deployment that appeared during confirmation. The fallback deploys with the exact linked project ID and discovered scope, waits for `READY`, resolves the stable production hostname, and smoke-tests:

```text
/
/demo/lotus-table
/demo/concord-auto-lab
/demo/luna-nail-studio
/demo/piedmont-home-services
/demo/cabarrus-style-house
/demo/queen-city-tax-advisory
/demo/vercel-smoke-test-missing-route  (must return 404)
```

## Status and dashboard

```bash
npm run vercel:status
```

Status verifies authentication and the exact link, prints recent production and preview deployments, the stable production domain, current Git SHA, branch, ahead/behind counts, and whether local `main` matches `origin/main`. It never displays a token.

Open the correct linked project dashboard with:

```bash
npm run vercel:open
```

Do not hardcode a dashboard team URL; the visible dashboard slug may be incomplete or may change.

## Current links and production links

A current demo link is built from the Studio’s current origin and `/demo/[slug]`; it remains in the same local, preview, or production environment. A production demo link uses the validated stable production hostname. Temporary commit-specific preview URLs are never treated as the production host.

## Visibility is not access control

`studioVisibility: "unlisted"` hides an enabled demo from the Studio but leaves its direct route reachable. Disabled demos do not render. `noindex`, `nofollow`, `robots.txt`, and an empty sitemap reduce discovery but are not authentication.

Do not put confidential prospect notes, customer data, credentials, private sales history, or unpublished personal information in this application. Add real authentication or deployment protection before using it for private data.

## Troubleshooting

- **Wrong project ID or name:** stop; do not relink or deploy. Confirm the repository path and authenticated Vercel account. The scripts accept only the fixed project above.
- **Project not found:** run `npm run vercel:whoami`, authenticate with `npm run vercel:setup`, and verify the owning team grants project access. Do not create a replacement.
- **Wrong or unknown scope:** do not copy a truncated dashboard slug. Setup discovers the owner from `vercel teams list --json` and `vercel project list --json`.
- **No valid CLI session:** run setup in a normal PowerShell terminal so browser login or `Read-Host -AsSecureString` can interact safely.
- **Production already started from Git:** run `npm run deploy:production`; the commit-SHA guard waits for it and skips the manual deployment.
- **Production refuses the Git state:** commit every intended file on `main`, push it, and confirm `git status` is clean and `git rev-parse HEAD` matches `git rev-parse origin/main`.
- **Build failure:** fix the local release gate first. Vercel build logs are shown only after an attempted deployment returns a usable URL.
- **No production link in the Studio:** verify the stable production URL is available to the server runtime, then rebuild. Unsafe or temporary values are intentionally rejected.

After a prospect becomes a client, replace sample content and media, reverify every action, and obtain owner approval. Remove the concept disclosure and indexing restrictions only for an authorized official launch.
