# apps/macos — Claude instructions

> Overview, sign-in flow and release steps: [README.md](./README.md). Git conventions: root [CLAUDE.md](../../CLAUDE.md).

- Tauri 2, Rust in `src-tauri/src`: `lib.rs` (window, commands, deep link), `auth.rs` (pure, unit-tested: callback parsing, inbox, log lines), `boards.rs` (job board windows and their statuses, unit-tested), `board_page.js` (is the board page signed in), `board_confirm.js` (lets the user say so), `board_offers.rs` (search window: allowed pages, offers waiting to be saved, unit-tested), `board_keep.js` (the bar that keeps the offer on screen), `site_data.rs` (erases a board's session), `updater.rs` (in-app updates from GitHub Releases, release builds only), `bridge.js` (injected `window.apply`).
- The window loads the hosted app; no web build ships in the bundle. Keep it that way unless the founder decides otherwise.
- The bridge contract is `apps/web/src/lib/desktop.ts` (`DesktopBridge`). Change both sides together, and add any new command to `build.rs` and `capabilities/default.json`.
- Board sessions stay on the device: never read, copy or send their cookies (ADR-004/006). Open a board only on a user action, never in the background. Read a board page's offer only when the user clicks to keep it, never a list of results.
- Never log a code, token or URL. Never handle Apple signing credentials: signing is the owner's step (README).
- Tests: `pnpm --filter @apply/macos test` (needs WebKitGTK headers on Linux; CI job `macos-app`).
- Release tag: `macos-vX.Y.Z` (workflow `macos-release.yml`). Release secrets come from Bitwarden Secrets Manager; never generate, read or store the updater key.
