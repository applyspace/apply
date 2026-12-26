# Apply

The calm way to find your next job. Find offers across job boards, track applications and interviews, and write better applications, all in one space.

- Website and web app: [applyspace.app](https://applyspace.app)
- Mac app: [download the latest Apply for macOS](https://github.com/applyspace/apply/releases/download/macos-current/Apply.dmg) (Apple Silicon, macOS 11+). All versions and their source code are on the [Releases](https://github.com/applyspace/apply/releases) page. The app updates itself: when a new version is ready, the sidebar shows **Relaunch to update**.

> The Mac app is not signed with an Apple Developer ID yet. On the first launch, macOS 15 and later block it once: open System Settings > Privacy & Security and click **Open Anyway**.

## Status

Candidate data lives in the cloud, in a shared Supabase database, so the web app, the Mac app, the extension and mobile see the same data. Job board sessions stay on the user's Mac and are never read or sent.

## Repository

```
apps/
  web/        Next.js 16 app: the product and the public website
  macos/      Mac app (Tauri 2): a native window on the hosted app, browser sign-in, job board windows, in-app updates
  desktop/    Former Electron shell, replaced by apps/macos
  mobile/     Expo app, iOS first (not started)
packages/
  core/       Shared types and constants (@apply/core)
  db/         Local offers cache (SQLite). Nothing else is stored locally
  connectors/ Job board connector contract, parsers and local Playwright probe (fixtures only in CI)
  scraper/    Legacy Playwright scraper, cookie based (replaced by packages/connectors)
studio/       Sanity Studio for the website content (the website itself is in apps/web, app/(site))
docs/         Product and data notes (offers cache, analytics, demo account, ...)
```

Planned: `apps/extension`, `packages/ai`.

## Stack

| Layer | Tech |
|---|---|
| Web | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, deployed on Vercel |
| Mac app | Tauri 2 (Rust), loads the hosted app; releases and updates through GitHub Releases |
| Database | Supabase (Postgres, RLS) for all user records; SQLite only as a local offers cache, see [docs/offers-cache.md](./docs/offers-cache.md) |
| Auth | Supabase Auth: Google, LinkedIn, email link. The Mac app signs in through the system browser |
| Website content | Sanity |
| Analytics | PostHog |
| Package manager | pnpm workspaces |

## Getting started

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # fill in the Supabase URL and publishable key
pnpm web                                       # the web app on http://localhost:3000
```

Mac app (needs Rust and the Xcode command line tools), see [apps/macos/README.md](./apps/macos/README.md):

```bash
pnpm --filter @apply/macos dev    # the window, pointed at localhost:3000
pnpm --filter @apply/macos test   # Rust unit tests
```

## Releases

- Web: deployed by Vercel from `main`, tagged `web-vX.Y.Z`.
- Mac app: push a tag `macos-vX.Y.Z` from `main`. The **macOS release** workflow builds the .dmg and the signed update, publishes the release, and updates the feed installed apps read. Release secrets live in Bitwarden Secrets Manager; setup in [apps/macos/README.md](./apps/macos/README.md#release-secrets-bitwarden-secrets-manager-owner-only).

## Git workflow

- Apps use **release branching**: branch from `release/x.y`, open the pull request into that release branch. When the release is ready, `release/x.y` is merged into `main` and tagged. There is no `develop` branch.
- The site uses **environment branching**: `staging` and `production`.
- Versioning is SemVer (`0.x` until launch). Tags per app: `web-vX.Y.Z`, `macos-vX.Y.Z`, `desktop-vX.Y.Z`, `ios-vX.Y.Z`, `extension-vX.Y.Z`. The site is not versioned.
- Commit messages follow gitmoji + scope, see [CLAUDE.md](./CLAUDE.md).
