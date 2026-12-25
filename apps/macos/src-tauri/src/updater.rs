//! In-app updates from GitHub Releases.
//!
//! Release builds (tag `macos-vX.Y.Z`, see .github/workflows/macos-release.yml) add an updater config
//! with the public key and the feed URL. Builds without it (dev, manual CI runs) skip all of this.
//!
//! The app checks the feed at launch and then every few hours. A newer version is downloaded in the
//! background and kept in memory; the page shows "Relaunch to update" (window.apply.getUpdate) and
//! the click installs it and restarts the app (window.apply.installUpdate). Nothing is installed
//! without that click. The update's signature is checked against the public key before install.

use serde::Serialize;
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Manager, Runtime};
use tauri_plugin_updater::{Update, UpdaterExt};

/// Event the page listens to (bridge.js) to show the update card without waiting for its next poll.
const READY_JS: &str = "window.dispatchEvent(new Event('apply:update-ready'))";
const CHECK_EVERY: Duration = Duration::from_secs(4 * 60 * 60);
const FIRST_CHECK_AFTER: Duration = Duration::from_secs(20);

struct Ready {
    update: Update,
    bytes: Vec<u8>,
}

#[derive(Default)]
pub struct UpdateStore(Mutex<Option<Ready>>);

#[derive(Serialize, Debug, PartialEq)]
pub struct UpdateInfo {
    pub version: String,
}

impl UpdateStore {
    pub fn info(&self) -> Option<UpdateInfo> {
        self.0.lock().ok()?.as_ref().map(|ready| UpdateInfo {
            version: ready.update.version.clone(),
        })
    }

    fn take(&self) -> Option<Ready> {
        self.0.lock().ok()?.take()
    }

    fn put(&self, ready: Ready) {
        if let Ok(mut slot) = self.0.lock() {
            *slot = Some(ready);
        }
    }

    fn holds(&self, version: &str) -> bool {
        self.0
            .lock()
            .map(|slot| slot.as_ref().is_some_and(|r| r.update.version == version))
            .unwrap_or(false)
    }
}

/// True when this build carries an updater config (release builds only).
pub fn configured<R: Runtime>(app: &AppHandle<R>) -> bool {
    app.config().plugins.0.contains_key("updater")
}

/// Registers the updater plugin and starts the background checks. No-op without a config.
pub fn start<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    app.manage(UpdateStore::default());
    if !configured(app) {
        return Ok(());
    }
    app.plugin(tauri_plugin_updater::Builder::new().build())?;
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(FIRST_CHECK_AFTER);
        loop {
            tauri::async_runtime::block_on(check_and_download(&app));
            std::thread::sleep(CHECK_EVERY);
        }
    });
    Ok(())
}

async fn check_and_download<R: Runtime>(app: &AppHandle<R>) {
    let Ok(updater) = app.updater() else {
        return;
    };
    let Ok(Some(update)) = updater.check().await else {
        return;
    };
    let store = app.state::<UpdateStore>();
    if store.holds(&update.version) {
        return;
    }
    let Ok(bytes) = update.download(|_, _| {}, || {}).await else {
        return;
    };
    store.put(Ready { update, bytes });
    if let Some(window) = app.get_webview_window(crate::MAIN) {
        let _ = window.eval(READY_JS);
    }
}

/// Installs the downloaded update and restarts the app. Errors leave the current version running.
pub fn install_and_restart<R: Runtime>(app: &AppHandle<R>) -> Result<(), String> {
    let store = app.state::<UpdateStore>();
    let ready = store
        .take()
        .ok_or_else(|| "No update is ready.".to_string())?;
    if ready.update.install(&ready.bytes).is_err() {
        store.put(ready);
        return Err("The update could not be installed.".into());
    }
    app.restart();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn empty_store_has_no_update() {
        let store = UpdateStore::default();
        assert_eq!(store.info(), None);
        assert!(!store.holds("1.0.0"));
        assert!(store.take().is_none());
    }
}
