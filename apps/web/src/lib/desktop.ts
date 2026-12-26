/**
 * Bridge to the Electron shell (`window.apply`, exposed by apps/desktop preload).
 * Mirrors the subset of apps/desktop/src/shared/ipc.ts used by the web app;
 * absent in a regular browser.
 */
export type DesktopAuthCallback = { code: string } | { error: true };

/** Steps reported to the shell's auth log (names only, never a code or a token). */
export type DesktopAuthStage =
  | 'sign-in-start'
  | 'open-browser-failed'
  | 'no-return-timeout'
  | 'callback-taken'
  | 'callback-invalid'
  | 'exchange-start'
  | 'exchange-ok'
  | 'exchange-error'
  | 'exchange-timeout';

export interface DesktopAuthReport {
  stage: DesktopAuthStage;
  errorName?: string;
  status?: number;
}

export interface DesktopBridge {
  openExternal: (url: string) => Promise<void>;
  getInfo: () => Promise<{ packaged: boolean; platform: string }>;
  onAuthCallback: (listener: (payload: DesktopAuthCallback) => void) => () => void;
  takeAuthCallback: () => Promise<DesktopAuthCallback | null>;
  /** Absent in shells older than the auth log: callers use optional chaining. */
  resetAuth?: () => Promise<void>;
  reportAuth?: (report: DesktopAuthReport) => void;
  /**
   * Mac app (Tauri) only: opens the job board's sign-in in an app window and resolves when it closes,
   * true when the user signed in. The session stays on the device (ADR-004/ADR-006).
   */
  connectBoard?: (boardId: string) => Promise<boolean>;
  /** Mac app (Tauri) only: boards connected on this device, by board id. */
  getBoardStatuses?: () => Promise<Record<string, boolean>>;
  /** Mac app (Tauri) release builds only: a newer version already downloaded, or null. */
  getUpdate?: () => Promise<DesktopUpdate | null>;
  /** Called when a newer version finishes downloading. Returns an unsubscribe function. */
  onUpdateReady?: (listener: () => void) => () => void;
  /** Installs the downloaded version and restarts the app. */
  installUpdate?: () => Promise<void>;
}

export interface DesktopUpdate {
  version: string;
}

/** Deep link that hands the one-time code back to the desktop app. */
export const DESKTOP_AUTH_REDIRECT = 'applyspace://auth/callback';

/**
 * Where Supabase sends the system browser after sign-in (must be in its redirect
 * allow-list). Browsers refuse to launch an app from a redirect the user did not
 * click, so this page asks for one click and then opens `DESKTOP_AUTH_REDIRECT`.
 */
export const DESKTOP_AUTH_BRIDGE = 'https://get-apply.app/auth/desktop';

/**
 * Production origins that serve the bridge page. `applyspace.app` is the previous domain: Mac apps built
 * before the move still load it, so sign-in started there comes back there.
 */
const BRIDGE_ORIGINS = ['https://get-apply.app', 'https://applyspace.app'];

/** The bridge page on the current production origin, or on the main domain from anywhere else (local server, previews). */
export function desktopAuthBridge(origin: string): string {
  return BRIDGE_ORIGINS.includes(origin) ? `${origin}/auth/desktop` : DESKTOP_AUTH_BRIDGE;
}

export function getDesktopBridge(): DesktopBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { apply?: Partial<DesktopBridge> }).apply;
  return bridge?.openExternal && bridge.getInfo && bridge.onAuthCallback && bridge.takeAuthCallback
    ? (bridge as DesktopBridge)
    : null;
}

/**
 * Token the macOS app (apps/macos, Tauri) adds to its user agent. It loads the hosted app, so the
 * proxy uses it to send a signed-out window to the sign-in screen instead of the public website.
 */
export const DESKTOP_USER_AGENT_TOKEN = 'ApplyDesktop/';

export function isDesktopUserAgent(userAgent: string | null | undefined): boolean {
  return typeof userAgent === 'string' && userAgent.includes(DESKTOP_USER_AGENT_TOKEN);
}
