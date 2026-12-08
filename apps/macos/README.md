# Apply for macOS (Tauri)

A native macOS window on the hosted Apply app. Rust shell (Tauri 2) in `src-tauri`, no bundled web build: the window loads `https://applyspace.app`, so the app is always the version in production.

## First launch

1. A local launcher page (`launcher/index.html`) opens `https://applyspace.app/login`, or says the Mac is offline.
2. On first launch the sign-in page shows two intro screens (`apps/web/src/components/auth/DesktopIntro.tsx`), then the sign-in screen: Google, LinkedIn, email. "Skip" jumps to sign-in. Seen once per Mac (`localStorage` key `apply.desktop.introSeen`).
3. Signed in, the same window is the app. Signed out, the web proxy sends the window to `/login`, never to the website (user agent token `ApplyDesktop/`, see `apps/web/src/lib/desktop.ts`).

## Sign-in

Google refuses sign-in inside embedded web views, so the app signs in through the system browser, like the Electron app did:

`/login` → system browser → Supabase → `https://applyspace.app/auth/desktop` ("Open Apply" button) → `applyspace://auth/callback?code=…` → the app keeps the one-time code (`src-tauri/src/auth.rs`) and wakes the page → the page exchanges it (`DesktopAuthBridge`).

The bridge is `window.apply`, injected on the app's origin only (`src-tauri/src/bridge.js`), with the same methods as the Electron preload. The hosted app may call five commands and nothing else (`src-tauri/capabilities/default.json`). Links to other sites open in the system browser.

Supabase redirect allow-list: `https://applyspace.app/auth/desktop` and `applyspace://auth/callback` (already there for the Electron app).

Auth log: `~/Library/Logs/app.applyspace.macos/auth.log`, stage names only, never a code, token or URL.

## Job boards

Settings > Connections (web) calls `window.apply.connectBoard(boardId)` in the app. The app opens the board's own sign-in page in a separate window (`src-tauri/src/boards.rs`: LinkedIn, Welcome to the Jungle, HelloWork, Jobs that Make Sense). The user signs in there; the session stays in the app's web data on this Mac (ADR-004, ADR-006). The app never reads, copies or sends the cookies.

When the window closes, the board counts as connected if the window ended on a page of the board that is not a sign-in page. It is a guess, and a user who closes the window from the board's home page without signing in will show as connected. Statuses are kept in `~/Library/Application Support/app.applyspace.macos/boards.json` and read by the web through `getBoardStatuses()`.

Not yet: disconnecting a board, and the connectors actually fetching offers with these sessions.

## Develop

Needs Rust (`rustup`) and Xcode command line tools.

```sh
pnpm web                        # the web app on http://localhost:3000
pnpm --filter @apply/macos dev  # the window, pointed at localhost
pnpm --filter @apply/macos test # Rust unit tests
```

In dev the `applyspace://` scheme is not registered, so sign-in stays in the window (`packaged: false`). Point a build at another host with `APPLY_APP_URL=https://… pnpm --filter @apply/macos build`.

## Release

Actions > **macOS release** > Run workflow builds `Apply_<version>_aarch64.dmg` (artifact), or push a tag `macos-vX.Y.Z` to publish it as a GitHub pre-release. Bump `version` in `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml` first.

### Signing and notarization (owner only)

The build is ad-hoc signed (`signingIdentity: "-"`), so macOS asks for right-click > Open on first launch. Developer ID signing and notarization need the owner's Apple Developer account. Claude never handles these credentials.

1. In the Apple Developer account, create a **Developer ID Application** certificate and export it as a `.p12`.
2. In GitHub (Settings > Secrets and variables > Actions > Secrets), add `APPLE_CERTIFICATE` (the `.p12` in base64), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY` (e.g. `Developer ID Application: Name (TEAMID)`), and for notarization `APPLE_ID`, `APPLE_PASSWORD` (an app-specific password) and `APPLE_TEAM_ID`.
3. Pass them as `env` to the build step of `.github/workflows/macos-release.yml` and import the certificate into a keychain first (Tauri's guide: https://v2.tauri.app/distribute/sign/macos/). Tauri then signs and notarizes on its own.

## Relation to the Electron app

`apps/desktop` (Electron) still exists and registers the same `applyspace://` scheme. Install only one of the two on a Mac, or macOS may hand the sign-in link to the other one. Once this app is validated, `apps/desktop` and its workflow can be removed.

## Not yet

- Auto-update (needs signing first).
- Intel Macs (add the `x86_64-apple-darwin` target when someone needs it).
- Links with `target="_blank"` inside the app do nothing yet: use `window.apply.openExternal`.
