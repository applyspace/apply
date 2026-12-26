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

While the window is open, `src-tauri/src/board_page.js` looks at the page every 0.8 s: visible links, buttons and password fields, nothing else. When a page of the board (not a sign-in or security page) offers no way to sign in twice in a row, the board counts as connected and the window closes by itself. Footers and links to other sites (recruiter spaces) are ignored. If the user has left the sign-in page and the answer is still not clear after about 2.5 s, a small bar (`board_confirm.js`) lets them say they are signed in, which closes the window. A window closed before that marks the board disconnected if its last clear answer was "signed out", and otherwise leaves its state as it was. Statuses are kept in `~/Library/Application Support/app.applyspace.macos/boards.json` and read by the web through `getBoardStatuses()`.

A connected board has two actions in Settings > Connections:

- **Check connection** opens the board again. The window closes right away if the session is still valid, otherwise the user signs in again.
- **Disconnect** (`disconnectBoard`, `src-tauri/src/site_data.rs`) asks WebKit to erase the board's cookies, storage and cache by domain name, without reading them.

The app opens a board only when the user asks. Nothing visits a board in the background, so a session that expires shows as connected until the next check.

Limits: the detection relies on the wording and links of each board's pages, so check it on the real boards after a redesign. Popups open inside the app, but Google may refuse its sign-in there; email and password always work.

### Search and keep offers

"Search now" on the Offers pages lists the connected boards. Picking one calls `searchBoard(boardId, url)`: the web app builds the board's results URL from the search profile (`apps/web/src/lib/boardSearch.ts`) and the app opens it in a window with the user's session. The URL must be `https` on the board's own domain. The user browses; Apply reads no list of results and opens no page by itself.

On a job page, `src-tauri/src/board_keep.js` adds a bar with **Keep in Apply**. Only a click on it hands over the offer on screen (title, company, place, contract, salary, description, address), read from the page's own job data (schema.org `JobPosting`) or else its visible text. When the title or the company can't be read, the bar shows two fields to complete.

The offer waits in the app (`board_offers.rs`) until the page takes it (`onBoardOffer`, `takeBoardOffers`), checks it (`apps/web/src/lib/boardOffer.ts`) and saves it to the user's offers. The bar then says whether it was saved (`reportBoardOffer`). Keeping the same offer again refreshes it. An offer nobody takes within 16 s is dropped and the bar offers to try again.

Limits: job page addresses and the visible-text fallback depend on each board, so check them on the real boards after a redesign. Welcome to the Jungle and Jobs that Make Sense get the search words only; other filters are set on the board.

## Develop

Needs Rust (`rustup`) and Xcode command line tools.

```sh
pnpm web                        # the web app on http://localhost:3000
pnpm --filter @apply/macos dev  # the window, pointed at localhost
pnpm --filter @apply/macos test # Rust unit tests
```

In dev the `applyspace://` scheme is not registered, so sign-in stays in the window (`packaged: false`). Point a build at another host with `APPLY_APP_URL=https://… pnpm --filter @apply/macos build`.

## Releases and updates

- **Test build:** Actions > **macOS release** > Run workflow builds `Apply_<version>_aarch64.dmg`, kept 30 days as the `apply-macos` artifact. No updater, no secrets.
- **Release:** push a tag `macos-vX.Y.Z` from `main`. The version comes from the tag (no file to bump). The workflow publishes:
  - the GitHub release `macos-vX.Y.Z`: the .dmg, `Apply.app.tar.gz` and its `.sig` (the signed update), `latest.json`, plus the source code archives GitHub adds to every release;
  - the `macos-current` release: the newest `Apply.dmg` under a stable link (`https://github.com/applyspace/apply/releases/download/macos-current/Apply.dmg`) and `latest.json`, the feed installed apps read.

### In-app updates

Release builds carry an updater config (public key and feed URL, written by the workflow); other builds skip updates. The app checks the feed 20 s after launch and every 4 hours (`src-tauri/src/updater.rs`). A newer version is downloaded in the background and its signature checked against the public key. The sidebar then shows **Relaunch to update** with the version (`apps/web/src/components/layout/UpdateCard.tsx`, bridge `getUpdate`, `onUpdateReady`, `installUpdate`). The click installs it and restarts the app. Nothing installs without that click.

Updates go from one release build to the next: builds made before the updater existed, and test builds, never update. Install the first release by hand.

### Release secrets (Bitwarden Secrets Manager, owner only)

The update signing key lives in Bitwarden Secrets Manager. GitHub holds only a machine account token and the ids of the secrets. Claude never creates, reads or handles these values.

1. Generate the key pair on your Mac: `pnpm dlx @tauri-apps/cli@2.13.0 signer generate -w ~/.tauri/apply-updater.key`, with a password. Losing this key means installed apps can no longer update: keep it only in Bitwarden.
2. In Bitwarden Secrets Manager, create a project `apply-release` with three secrets: the private key (content of `apply-updater.key`), its password, and the public key (content of `apply-updater.key.pub`).
3. Create a machine account with read access to that project, and an access token for it.
4. In GitHub (Settings > Secrets and variables > Actions):
   - secret `BW_ACCESS_TOKEN`: the access token;
   - variables `BWS_UPDATER_PRIVATE_KEY_ID`, `BWS_UPDATER_KEY_PASSWORD_ID`, `BWS_UPDATER_PUBLIC_KEY_ID`: the id of each secret;
   - variable `BWS_BASE_URL` only for an EU account: `https://vault.bitwarden.eu`.
5. Delete `~/.tauri/apply-updater.key` from the Mac.

Apple signing credentials can go in the same project later and be read the same way.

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

- Intel Macs (add the `x86_64-apple-darwin` target when someone needs it).
- Links with `target="_blank"` inside the app do nothing yet: use `window.apply.openExternal`.

## Installer window

The .dmg opens on a 660 x 420 window, the pastel wash with a light grain, Apply.app on the left, a wavy plum (#3D012D) arrow that fades in, Applications on the right, and "Drag Apply to Applications" in Geist Mono below. The background is `src-tauri/dmg-background.jpg`, set under `bundle.macOS.dmg` in `tauri.conf.json`. Icons and text are placed so that the content is centred when Finder shows its status bar and path bar; with Finder's default settings it sits slightly higher.
