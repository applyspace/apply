# Apply for macOS (Tauri)

A native macOS window on the hosted Apply app. Rust shell (Tauri 2) in `src-tauri`, no bundled web build: the window loads `https://applyspace.app`, so the app is always the version in production.

## First launch and sign-in

How it works:

1. A local launcher page (`launcher/index.html`) opens `https://applyspace.app/login`, or says the Mac is offline. Signed out, the web proxy always sends the window there, never to the website (user agent token `ApplyDesktop/`, see `apps/web/src/lib/desktop.ts`).
2. The app shows a minimal centred screen: logo, title, one **Continue in browser** button (`apps/web/src/components/auth/DesktopSignIn.tsx`).
3. The button starts a PKCE flow in the app (the verifier stays in the app) and opens `/auth/desktop/sign-in?challenge=…` in the browser, where the user picks Google, LinkedIn or email (`BrowserSignIn.tsx`, `lib/desktop-signin.ts`).
4. Supabase sends the browser to `https://applyspace.app/auth/desktop`, which asks the browser to open Apply (`applyspace://auth/callback?code=…`). The app keeps the one-time code (`src-tauri/src/auth.rs`), wakes the page, and `DesktopAuthBridge` exchanges it. The app lands on Home.

The browser never holds the session, and only the app that started the flow can finish it. Google refuses sign-in inside embedded web views, which is another reason the sign-in runs in the browser.

The bridge is `window.apply`, injected on the app's origin only (`src-tauri/src/bridge.js`), with the same methods as the Electron preload. The hosted app may call the commands listed in `src-tauri/capabilities/default.json` and nothing else. Links to other sites open in the system browser.

Supabase: the redirect allow-list must contain `https://applyspace.app/auth/desktop` and `applyspace://auth/callback` (already there for the Electron app). Email sign-in also needs the Email provider enabled (magic link).

Auth log: `~/Library/Logs/app.applyspace.macos/auth.log`, stage names only, never a code, token or URL.

## Job boards

Settings > Connections (web) calls `window.apply.connectBoard(boardId)` in the app. The app opens the board's own sign-in page in a separate window (`src-tauri/src/boards.rs`: LinkedIn, Welcome to the Jungle, HelloWork, Jobs that Make Sense). The user signs in there; the session stays in the app's web data on this Mac (ADR-004, ADR-006). The app never reads, copies or sends the cookies.

While the window is open, `src-tauri/src/board_page.js` looks at the page every 0.8 s: visible links, buttons and password fields, nothing else. When a page of the board (not a sign-in or security page) offers no way to sign in twice in a row, the board counts as connected and the window closes by itself. A window closed before that marks the board disconnected if its last clear answer was "signed out", and otherwise leaves its state as it was. Statuses are kept in `~/Library/Application Support/app.applyspace.macos/boards.json` and read by the web through `getBoardStatuses()`.

A connected board has two actions in Settings > Connections:

- **Check connection** opens the board again. The window closes right away if the session is still valid, otherwise the user signs in again.
- **Disconnect** (`disconnectBoard`, `src-tauri/src/site_data.rs`) asks WebKit to erase the board's cookies, storage and cache by domain name, without reading them.

The app opens a board only when the user asks. Nothing visits a board in the background, so a session that expires shows as connected until the next check.

Limits: the detection relies on the wording and links of each board's pages, so check it on the real boards after a redesign. Popups open inside the app, but Google may refuse its sign-in there; email and password always work.

Not yet: the connectors fetching offers with these sessions.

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

The build is ad-hoc signed (`signingIdentity: "-"`), so macOS blocks its first launch. Each newly downloaded build is blocked once.

- **macOS 15 and later:** right-click > Open no longer works.
  1. Click **Done** in the "Apply.app Not Opened" dialog.
  2. Open System Settings > Privacy & Security and click **Open Anyway** next to the Apply.app line.
  3. Confirm, then open the app again.
- **macOS 14 and earlier:** right-click > Open is enough.

Developer ID signing and notarization remove this step. They need the owner's Apple Developer account.

1. In the Apple Developer account, create a **Developer ID Application** certificate and export it as a `.p12`.
2. In GitHub (Settings > Secrets and variables > Actions > Secrets), add `APPLE_CERTIFICATE` (the `.p12` in base64), `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY` (e.g. `Developer ID Application: Name (TEAMID)`), and for notarization `APPLE_ID`, `APPLE_PASSWORD` (an app-specific password) and `APPLE_TEAM_ID`.
3. Pass them as `env` to the build step of `.github/workflows/macos-release.yml` and import the certificate into a keychain first (Tauri's guide: https://v2.tauri.app/distribute/sign/macos/). Tauri then signs and notarizes on its own.

## Relation to the Electron app

`apps/desktop` (Electron) still exists and registers the same `applyspace://` scheme. Its packaged app claims the scheme each time it launches. A dev run claims it only with `APPLY_ELECTRON_DEEPLINK=1`. Install only one of the two on a Mac, or macOS may hand the sign-in link to the other one. Once this app is validated, `apps/desktop` and its workflow can be removed.

## Not yet

- Auto-update (needs signing first).
- Intel Macs (add the `x86_64-apple-darwin` target when someone needs it).
- Links with `target="_blank"` inside the app do nothing yet: use `window.apply.openExternal`.

## Installer window

The .dmg opens on a 660 x 420 window, the pastel wash with a light grain, Apply.app on the left, a wavy plum (#3D012D) arrow that fades in, Applications on the right, and "Drag Apply to Applications" in Geist Mono below. The background is `src-tauri/dmg-background.jpg`, set under `bundle.macOS.dmg` in `tauri.conf.json`. Icons and text are placed so that the content is centred when Finder shows its status bar and path bar; with Finder's default settings it sits slightly higher.
