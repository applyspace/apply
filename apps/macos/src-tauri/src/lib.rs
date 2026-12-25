//! Apply for macOS: a native window on the hosted Apply app (applyspace.app).
//!
//! - The window opens a small local launcher (../launcher) that goes to the app's sign-in screen,
//!   or says the Mac is offline. The hosted app shows two intro screens on first launch, then the
//!   sign-in (Google, LinkedIn, email). Signed in, the same window is the app.
//! - Google refuses sign-in inside embedded web views, so sign-in runs in the system browser and
//!   comes back through `applyspace://auth/callback` (see auth.rs and apps/web/src/lib/desktop.ts).
//! - Pages outside the app's origin open in the system browser, never in the window.
//! - Job boards connect in their own window (boards.rs): the user signs in on the board's page and the
//!   session stays on this Mac.
//! - Release builds update themselves from GitHub Releases (updater.rs): the page offers
//!   "Relaunch to update" once a newer version is downloaded.

mod auth;
mod boards;
mod updater;
mod url_scheme;

use auth::{AuthCallback, AuthInbox, AuthReport};
use boards::BoardStore;
use serde::Serialize;
use std::collections::BTreeMap;
use std::io::Write;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;
use tauri::{
    AppHandle, Manager, Runtime, State, Url, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};
use tauri_plugin_deep_link::DeepLinkExt;
use tauri_plugin_opener::OpenerExt;

const MAIN: &str = "main";
const PROD_URL: &str = "https://applyspace.app";
const DEV_URL: &str = "http://localhost:3000";
/// Event the page listens to (bridge.js). The page then takes the callback itself.
const WAKE_JS: &str = "window.dispatchEvent(new Event('apply:auth-callback'))";

/// Base URL of the hosted app: `APPLY_APP_URL` at build time, else localhost in dev and applyspace.app in release.
fn app_base_url() -> Url {
    let raw = option_env!("APPLY_APP_URL").unwrap_or(if cfg!(debug_assertions) {
        DEV_URL
    } else {
        PROD_URL
    });
    Url::parse(raw).expect("APPLY_APP_URL must be a valid URL")
}

/// Board windows present as Safari (same engine), without the app's token: the boards only see a browser.
const SAFARI_UA: &str =
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";

fn now_secs() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn user_agent() -> String {
    // WebKit's own user agent, plus the token the web app's proxy looks for (DESKTOP_USER_AGENT_TOKEN).
    format!(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) ApplyDesktop/{}",
        env!("CARGO_PKG_VERSION")
    )
}

#[derive(Serialize)]
struct DesktopInfo {
    /// False in dev: the `applyspace://` scheme only works from an installed bundle.
    packaged: bool,
    platform: &'static str,
}

#[tauri::command]
fn get_info() -> DesktopInfo {
    DesktopInfo {
        packaged: !cfg!(debug_assertions),
        platform: if cfg!(target_os = "macos") {
            "darwin"
        } else {
            std::env::consts::OS
        },
    }
}

#[tauri::command]
fn open_external<R: Runtime>(app: AppHandle<R>, url: String) -> Result<(), String> {
    if !auth::is_openable_external(&url) {
        return Err("This link cannot be opened.".into());
    }
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|_| "Could not open the browser.".to_string())
}

#[tauri::command]
fn take_auth_callback(inbox: State<'_, AuthInbox>) -> Option<AuthCallback> {
    inbox.take()
}

#[tauri::command]
fn reset_auth(inbox: State<'_, AuthInbox>) {
    inbox.reset();
}

#[tauri::command]
fn get_board_statuses(store: State<'_, BoardStore>) -> BTreeMap<String, bool> {
    store.statuses()
}

/// Opens the board's sign-in page in its own window and resolves when the user closes it,
/// with true when the window ended on a signed-in page of the board. Cookies are never read.
#[tauri::command]
async fn connect_board<R: Runtime>(app: AppHandle<R>, board_id: String) -> Result<bool, String> {
    let board = boards::find(&board_id).ok_or_else(|| "Unknown job board.".to_string())?;
    let label = format!("board-{}", board.id);
    if let Some(window) = app.get_webview_window(&label) {
        let _ = window.set_focus();
        return Ok(false);
    }
    let start = Url::parse(board.sign_in_url).map_err(|_| "Invalid sign-in page.".to_string())?;
    let signed_in = Arc::new(AtomicBool::new(false));
    let seen = signed_in.clone();

    let window = WebviewWindowBuilder::new(&app, &label, WebviewUrl::External(start))
        .title(format!("Connect {}", board.label))
        .inner_size(1040.0, 780.0)
        .center()
        .user_agent(SAFARI_UA)
        .on_navigation(move |url| {
            if boards::looks_signed_in(board, url) {
                seen.store(true, Ordering::SeqCst);
            }
            true
        })
        .build()
        .map_err(|_| "Could not open the sign-in window.".to_string())?;

    let (tx, rx) = std::sync::mpsc::channel::<()>();
    let at_close = signed_in.clone();
    let watched = window.clone();
    window.on_window_event(move |event| match event {
        // Single-page sites change the URL without a navigation: look at where the window is when it closes.
        WindowEvent::CloseRequested { .. } => {
            if let Ok(url) = watched.url() {
                if boards::looks_signed_in(board, &url) {
                    at_close.store(true, Ordering::SeqCst);
                }
            }
        }
        WindowEvent::Destroyed => {
            let _ = tx.send(());
        }
        _ => {}
    });

    let _ = tauri::async_runtime::spawn_blocking(move || rx.recv()).await;
    let connected = signed_in.load(Ordering::SeqCst);
    if connected {
        app.state::<BoardStore>()
            .mark_connected(board.id, now_secs());
    }
    if let Some(main) = app.get_webview_window(MAIN) {
        let _ = main.set_focus();
    }
    Ok(connected)
}

#[tauri::command]
fn get_update(store: State<'_, updater::UpdateStore>) -> Option<updater::UpdateInfo> {
    store.info()
}

#[tauri::command]
fn install_update<R: Runtime>(app: AppHandle<R>) -> Result<(), String> {
    updater::install_and_restart(&app)
}

#[tauri::command]
fn report_auth<R: Runtime>(app: AppHandle<R>, report: AuthReport) {
    if let Some(line) = auth::report_line(&report) {
        auth_log(&app, &line);
    }
}

/// `<logs>/auth.log` (macOS: ~/Library/Logs/app.applyspace.macos/) and stdout. Fixed vocabulary only.
fn auth_log<R: Runtime>(app: &AppHandle<R>, line: &str) {
    let entry = format!("{} {line}\n", now_secs());
    print!("[auth] {entry}");
    if let Ok(dir) = app.path().app_log_dir() {
        let _ = std::fs::create_dir_all(&dir);
        if let Ok(mut file) = std::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(dir.join("auth.log"))
        {
            let _ = file.write_all(entry.as_bytes());
        }
    }
}

/// A deep link came in: keep the callback, bring the window forward and wake the page up.
/// The wake-up is repeated for ~16 s while the callback waits, because a page that is
/// reloading can miss one (lesson from the Electron shell, APP-132).
fn handle_deep_link<R: Runtime>(app: &AppHandle<R>, raw: &str) {
    let Some(callback) = auth::parse_auth_callback(raw) else {
        auth_log(app, "deep-link=ignored");
        return;
    };
    auth_log(
        app,
        if matches!(callback, AuthCallback::Code { .. }) {
            "deep-link=code"
        } else {
            "deep-link=no-code"
        },
    );
    app.state::<AuthInbox>().put(callback);

    if let Some(window) = app.get_webview_window(MAIN) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
    let app = app.clone();
    std::thread::spawn(move || {
        for _ in 0..8 {
            if !app.state::<AuthInbox>().is_waiting() {
                break;
            }
            if let Some(window) = app.get_webview_window(MAIN) {
                let _ = window.eval(WAKE_JS);
            }
            std::thread::sleep(Duration::from_secs(2));
        }
    });
}

fn bridge_script(base: &Url) -> String {
    let origin = base.origin().ascii_serialization();
    let start = base.join("/login").expect("valid start URL");
    include_str!("bridge.js")
        .replace("{{APP_ORIGIN}}", &origin)
        .replace("{{START_URL}}", start.as_str())
}

/// Release builds keep the window on the app: any other http(s) page opens in the system browser.
fn allow_navigation<R: Runtime>(app: &AppHandle<R>, base: &Url, url: &Url) -> bool {
    if cfg!(debug_assertions) {
        return true;
    }
    let local = matches!(url.scheme(), "tauri" | "about" | "data")
        || url.host_str() == Some("tauri.localhost");
    if local || url.origin() == base.origin() {
        return true;
    }
    if auth::is_openable_external(url.as_str()) {
        let _ = app.opener().open_url(url.as_str(), None::<&str>);
    }
    false
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init())
        .manage(AuthInbox::default())
        .invoke_handler(tauri::generate_handler![
            get_info,
            open_external,
            take_auth_callback,
            reset_auth,
            report_auth,
            connect_board,
            get_board_statuses,
            get_update,
            install_update
        ])
        .setup(|app| {
            // A packaged build takes the sign-in link back from any other app that claimed it
            // (a dev run of the old Electron app does). Dev builds leave the system setting alone.
            if !cfg!(debug_assertions) {
                let status = url_scheme::claim("applyspace", &app.config().identifier);
                auth_log(
                    app.handle(),
                    if status == 0 {
                        "url-scheme claimed"
                    } else {
                        "url-scheme claim failed"
                    },
                );
            }

            updater::start(app.handle())?;

            let boards_file = app.path().app_config_dir()?.join("boards.json");
            app.manage(BoardStore::load(boards_file));

            let base = app_base_url();
            let handle = app.handle().clone();
            let nav_base = base.clone();

            WebviewWindowBuilder::new(app, MAIN, WebviewUrl::App("index.html".into()))
                .title("Apply")
                .inner_size(1280.0, 832.0)
                .min_inner_size(960.0, 640.0)
                .center()
                .user_agent(&user_agent())
                .initialization_script(bridge_script(&base))
                .on_navigation(move |url| allow_navigation(&handle, &nav_base, url))
                .build()?;

            // Links that arrive while the app runs, and the one that launched it.
            let handle = app.handle().clone();
            app.deep_link().on_open_url(move |event| {
                for url in event.urls() {
                    handle_deep_link(&handle, url.as_str());
                }
            });
            if let Ok(Some(urls)) = app.deep_link().get_current() {
                for url in urls {
                    handle_deep_link(app.handle(), url.as_str());
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Apply");
}
