//! Job boards the user connects from the Mac app (Settings > Connections on the web).
//! The board's own sign-in page opens in an app window; the session (cookies) stays in the app's
//! web data on this Mac and is never read, copied or sent anywhere (ADR-004, ADR-006).
//! Whether the user signed in is guessed from where the window ended up: a page of the board that
//! is not a sign-in page. Ids match `JOB_BOARDS` in apps/web/src/components/connections/boards.ts.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use url::Url;

pub struct Board {
    pub id: &'static str,
    pub label: &'static str,
    /// Same pages as packages/scraper/src/platforms/*/auth.ts.
    pub sign_in_url: &'static str,
    /// The board's domain: the host or one of its subdomains.
    pub domain: &'static str,
}

pub const BOARDS: &[Board] = &[
    Board { id: "linkedin", label: "LinkedIn", sign_in_url: "https://www.linkedin.com/login", domain: "linkedin.com" },
    Board { id: "wttj", label: "Welcome to the Jungle", sign_in_url: "https://www.welcometothejungle.com/fr/signin", domain: "welcometothejungle.com" },
    Board { id: "hellowork", label: "HelloWork", sign_in_url: "https://www.hellowork.com/fr-fr/compte/connexion.html", domain: "hellowork.com" },
    Board { id: "jobsthatmakesense", label: "Jobs that Make Sense", sign_in_url: "https://jobs.makesense.org/login", domain: "makesense.org" },
];

pub fn find(id: &str) -> Option<&'static Board> {
    BOARDS.iter().find(|b| b.id == id)
}

/// Path words of sign-in, sign-up and security pages, in English and French.
const AUTH_WORDS: &[&str] = &[
    "login", "signin", "sign-in", "signup", "sign-up", "logout", "connexion", "inscription", "register", "auth",
    "checkpoint", "uas", "password", "captcha", "challenge", "verify", "compte/connexion",
];

/// True when `url` is a page of the board that is not a sign-in or security page.
pub fn looks_signed_in(board: &Board, url: &Url) -> bool {
    let Some(host) = url.host_str() else { return false };
    let on_board = host == board.domain || host.ends_with(&format!(".{}", board.domain));
    if !on_board || url.scheme() != "https" {
        return false;
    }
    let path = url.path().to_ascii_lowercase();
    !AUTH_WORDS.iter().any(|w| path.contains(w))
}

/// Boards connected on this Mac, kept in `<app config>/boards.json` (board id -> connection time).
#[derive(Default, Serialize, Deserialize)]
struct Saved {
    connected: BTreeMap<String, u64>,
}

#[derive(Default)]
pub struct BoardStore {
    path: Option<PathBuf>,
    saved: Mutex<Saved>,
}

impl BoardStore {
    pub fn load(path: PathBuf) -> Self {
        let saved = std::fs::read(&path)
            .ok()
            .and_then(|bytes| serde_json::from_slice(&bytes).ok())
            .unwrap_or_default();
        BoardStore { path: Some(path), saved: Mutex::new(saved) }
    }

    pub fn statuses(&self) -> BTreeMap<String, bool> {
        let saved = self.saved.lock().unwrap_or_else(|e| e.into_inner());
        BOARDS.iter().map(|b| (b.id.to_string(), saved.connected.contains_key(b.id))).collect()
    }

    pub fn mark_connected(&self, id: &str, at: u64) {
        let mut saved = self.saved.lock().unwrap_or_else(|e| e.into_inner());
        saved.connected.insert(id.to_string(), at);
        if let Some(path) = &self.path {
            write(path, &saved);
        }
    }
}

fn write(path: &Path, saved: &Saved) {
    if let Some(dir) = path.parent() {
        let _ = std::fs::create_dir_all(dir);
    }
    if let Ok(json) = serde_json::to_vec_pretty(saved) {
        let _ = std::fs::write(path, json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn url(s: &str) -> Url {
        Url::parse(s).unwrap()
    }

    #[test]
    fn every_board_starts_on_a_sign_in_page_of_its_own_domain() {
        for board in BOARDS {
            let start = url(board.sign_in_url);
            assert!(!looks_signed_in(board, &start), "{} start page counts as signed in", board.id);
            assert!(start.host_str().unwrap().ends_with(board.domain), "{} start page is off its domain", board.id);
        }
    }

    #[test]
    fn a_board_page_after_sign_in_counts() {
        let linkedin = find("linkedin").unwrap();
        assert!(looks_signed_in(linkedin, &url("https://www.linkedin.com/feed/")));
        assert!(!looks_signed_in(linkedin, &url("https://www.linkedin.com/checkpoint/challenge/x")));
        assert!(!looks_signed_in(linkedin, &url("https://www.linkedin.com/uas/login-submit")));
        let wttj = find("wttj").unwrap();
        assert!(looks_signed_in(wttj, &url("https://www.welcometothejungle.com/fr/me/dashboard")));
    }

    #[test]
    fn other_sites_never_count() {
        let linkedin = find("linkedin").unwrap();
        assert!(!looks_signed_in(linkedin, &url("https://accounts.google.com/o/oauth2/auth")));
        assert!(!looks_signed_in(linkedin, &url("https://evil-linkedin.com/feed")));
        assert!(!looks_signed_in(linkedin, &url("http://www.linkedin.com/feed")));
    }

    #[test]
    fn statuses_list_every_board() {
        let store = BoardStore::default();
        store.mark_connected("wttj", 1);
        let statuses = store.statuses();
        assert_eq!(statuses.len(), BOARDS.len());
        assert_eq!(statuses.get("wttj"), Some(&true));
        assert_eq!(statuses.get("linkedin"), Some(&false));
    }

    #[test]
    fn ids_match_the_web_list() {
        let ids: Vec<_> = BOARDS.iter().map(|b| b.id).collect();
        assert_eq!(ids, ["linkedin", "wttj", "hellowork", "jobsthatmakesense"]);
        assert!(find("indeed").is_none());
    }
}
