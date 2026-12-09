# Apply — Claude instructions

> For a full project overview, stack, and architecture, see [README.md](./README.md).

## Monorepo structure

```
apps/web         → Next.js app (see apps/web/CLAUDE.md)
apps/desktop     → Electron shell (see apps/desktop/CLAUDE.md), to be replaced by apps/macos
apps/macos       → Tauri macOS app on the hosted web app (see apps/macos/CLAUDE.md)
apps/mobile      → Expo app, not started
packages/db      → Local offers cache, SQLite (see packages/db/CLAUDE.md)
packages/scraper → Playwright scraper (legacy, unused)
packages/connectors → Job board connector contract, parsers and local Playwright probe (see packages/connectors/README.md)
studio/          → Sanity Studio (website content), own pnpm root, see studio/README.md. The website is in apps/web (app/(site), src/site)
```

## Branching

- One branch and one pull request per Linear issue: branch from `main` (name from the Linear issue, e.g. `aurelienlouvel/app-123-title`), open the pull request into `main`. No stacked PRs, no `release/x.y`, no `develop` branch.
- The site uses environment branching: `staging` and `production`.
- Tags: `web-vX.Y.Z`, `desktop-vX.Y.Z`, `macos-vX.Y.Z`, `ios-vX.Y.Z`, `extension-vX.Y.Z`. SemVer, `0.x` until launch.

## Git conventions

All commit messages follow the gitmoji + scope format:

```
emoji(scope): message
```

**Scopes:** `web`, `desktop`, `mobile`, `extension`, `site`, `db`, `scraper`, `connectors`, `dev`, `config`, `deps`, `docs`

| Emoji | Code | When to use |
|---|---|---|
| ✨ | `:sparkles:` | New feature |
| 🐛 | `:bug:` | Bug fix |
| 💄 | `:lipstick:` | UI / styling changes |
| ♻️ | `:recycle:` | Refactor (no behavior change) |
| 🎨 | `:art:` | Code structure / formatting |
| 📝 | `:memo:` | Documentation |
| 🔧 | `:wrench:` | Config / tooling |
| ➕ | `:heavy_plus_sign:` | Add a dependency |
| ➖ | `:heavy_minus_sign:` | Remove a dependency |
| 🗑️ | `:wastebasket:` | Delete files or dead code |
| 🏗️ | `:building_construction:` | Architecture change |
| 🚀 | `:rocket:` | Performance improvement |
| 🔒 | `:lock:` | Security fix |
| 🌐 | `:globe_with_meridians:` | i18n |
| 🚧 | `:construction:` | Work in progress |
| 🔖 | `:bookmark:` | Release / version tag |

Examples:
```
✨(scraper): add HelloWork scraper
🐛(scraper): fix WTTJ selector broken after site update
♻️(scraper): extract deduplication logic to utils
💄(web): rework JobCard layout and salary badge
📝(docs): update README project structure
🔧(config): update scraper package.json scripts
➕(deps): add date-fns to web app
```
