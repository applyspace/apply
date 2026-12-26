//! Job boards the user connects from the Mac app (Settings > Connections on the web).
//! The board's own sign-in page opens in an app window; the session (cookies) stays in the app's
//! web data on this Mac and is never read, copied or sent anywhere (ADR-004, ADR-006).
//! While the window is open, `board_page.js` says whether the page still offers to sign in. Once a page
//! of the board no longer does, twice in a row, the board counts as connected and the window closes.
//! When the page is not clear, `board_confirm.js` lets the user say they are signed in.
//! The app opens a board only when the user asks: nothing visits it in the background. Ids match `JOB_BOARDS` in apps/web/src/components/connections/boards.ts.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use url::Url;

use crate::site_data::belongs_to;

pub struct Board {
    pub id: &'static str,
    pub label: &'static str,
    pub sign_in_url: &'static str,
    /// The board's domain: the host or one of its subdomains.
    pub domain: &'static str,
}

pub const BOARDS: &[Board] = &[
    Board { id: "linkedin", label: "LinkedIn", sign_in_url: "https://www.linkedin.com/login", domain: "linkedin.com" },
    Board { id: "wttj", label: "Welcome to the Jungle", sign_in_url: "https://www.welcometothejungle.com/fr/authenticate/signin?redirect=%2F", domain: "welcometothejungle.com" },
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
fn past_sign_in(board: &Board, url: &Url) -> bool {
    let Some(host) = url.host_str() else { return false };
    if !belongs_to(host, board.domain) || url.scheme() != "https" {
        return false;
    }
    let path = url.path().to_ascii_lowercase();
    !AUTH_WORDS.iter().any(|w| path.contains(w))
}

/// Script evaluated in the board window; its value is a `PageReport`.
pub const PAGE_JS: &str = include_str!("board_page.js");
/// Script that asks the user whether they are signed in; the answer comes back in `PageReport`.
pub const CONFIRM_JS: &str = include_str!("board_confirm.js");

#[derive(Deserialize)]
struct PageReport {
    url: String,
    state: String,
    #[serde(default)]
    confirmed: bool,
}

/// Same answer needed this many times in a row, so a page caught between two states does not count.
const SETTLED: u8 = 2;
/// Answers in a row past the sign-in page without a clear "signed in" before the user is asked.
const UNSURE: u8 = 3;

/// What the board window showed so far.
#[derive(Default)]
pub struct SignInWatch {
    signed_in_streak: u8,
    unsure_streak: u8,
    confirmed: bool,
    /// Last clear answer; `None` while no page gave one.
    last: Option<bool>,
}

impl SignInWatch {
    /// Takes the JSON value of `PAGE_JS`.
    pub fn observe(&mut self, board: &Board, report: &str) {
        let mut past = false;
        let mut confirmed = false;
        let answer = serde_json::from_str::<PageReport>(report).ok().and_then(|page| {
            let url = Url::parse(&page.url).ok()?;
            if !belongs_to(url.host_str()?, board.domain) {
                return None; // Google, Apple... during the sign-in.
            }
            past = past_sign_in(board, &url);
            confirmed = past && page.confirmed;
            match page.state.as_str() {
                _ if !past => Some(false),
                "signed-in" => Some(true),
                "signed-out" => Some(false),
                _ => None,
            }
        });
        self.confirmed |= confirmed;
        self.unsure_streak = if past && answer != Some(true) { (self.unsure_streak + 1).min(UNSURE) } else { 0 };
        self.signed_in_streak = if answer == Some(true) { (self.signed_in_streak + 1).min(SETTLED) } else { 0 };
        if self.is_signed_in() {
            self.last = Some(true);
        } else if answer == Some(false) {
            self.last = answer;
        }
    }

    pub fn is_signed_in(&self) -> bool {
        self.confirmed || self.signed_in_streak >= SETTLED
    }

    /// The user left the sign-in page and the board gives no clear answer: ask them.
    pub fn should_ask(&self) -> bool {
        self.unsure_streak >= UNSURE && !self.is_signed_in()
    }

    /// The board's state when its window closes; `None` keeps the one we had.
    pub fn outcome(&self) -> Option<bool> {
        self.last
    }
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

    /// `Some(time)` marks the board connected, `None` disconnected.
    pub fn set_connected(&self, id: &str, at: Option<u64>) {
        let mut saved = self.saved.lock().unwrap_or_else(|e| e.into_inner());
        match at {
            Some(at) => saved.connected.insert(id.to_string(), at),
            None => saved.connected.remove(id),
        };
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
            assert!(!past_sign_in(board, &start), "{} start page counts as signed in", board.id);
            assert!(start.host_str().unwrap().ends_with(board.domain), "{} start page is off its domain", board.id);
        }
    }

    #[test]
    fn a_board_page_after_sign_in_counts() {
        let linkedin = find("linkedin").unwrap();
        assert!(past_sign_in(linkedin, &url("https://www.linkedin.com/feed/")));
        assert!(!past_sign_in(linkedin, &url("https://www.linkedin.com/checkpoint/challenge/x")));
        assert!(!past_sign_in(linkedin, &url("https://www.linkedin.com/uas/login-submit")));
        let wttj = find("wttj").unwrap();
        assert!(past_sign_in(wttj, &url("https://www.welcometothejungle.com/fr/me/dashboard")));
    }

    #[test]
    fn other_sites_never_count() {
        let linkedin = find("linkedin").unwrap();
        assert!(!past_sign_in(linkedin, &url("https://accounts.google.com/o/oauth2/auth")));
        assert!(!past_sign_in(linkedin, &url("https://evil-linkedin.com/feed")));
        assert!(!past_sign_in(linkedin, &url("http://www.linkedin.com/feed")));
    }

    #[test]
    fn statuses_list_every_board() {
        let store = BoardStore::default();
        store.set_connected("wttj", Some(1));
        let statuses = store.statuses();
        assert_eq!(statuses.len(), BOARDS.len());
        assert_eq!(statuses.get("wttj"), Some(&true));
        assert_eq!(statuses.get("linkedin"), Some(&false));
        store.set_connected("wttj", None);
        assert_eq!(store.statuses().get("wttj"), Some(&false));
    }

    fn watch(pages: &[(&str, &str)]) -> SignInWatch {
        let mut watch = SignInWatch::default();
        for (url, state) in pages {
            let report = serde_json::json!({ "url": url, "state": state }).to_string();
            watch.observe(find("linkedin").unwrap(), &report);
        }
        watch
    }

    const LOGIN: (&str, &str) = ("https://www.linkedin.com/login", "signed-out");
    const FEED: (&str, &str) = ("https://www.linkedin.com/feed/", "signed-in");

    #[test]
    fn connected_once_the_page_settles_past_sign_in() {
        assert!(!watch(&[LOGIN, FEED]).is_signed_in());
        let done = watch(&[LOGIN, FEED, FEED]);
        assert!(done.is_signed_in());
        assert_eq!(done.outcome(), Some(true));
    }

    #[test]
    fn leaving_the_sign_in_page_without_signing_in_does_not_connect() {
        let home = ("https://www.linkedin.com/", "signed-out");
        assert_eq!(watch(&[LOGIN, home, home, home]).outcome(), Some(false));
        // A security page never counts, whatever it shows.
        let check = ("https://www.linkedin.com/checkpoint/challenge/x", "signed-in");
        assert_eq!(watch(&[LOGIN, check, check]).outcome(), Some(false));
    }

    #[test]
    fn an_unclear_board_page_asks_the_user() {
        let home = ("https://www.linkedin.com/", "signed-out");
        assert!(!watch(&[LOGIN, LOGIN, LOGIN, LOGIN]).should_ask());
        assert!(!watch(&[LOGIN, home, home]).should_ask());
        let mut asked = watch(&[LOGIN, home, home, home]);
        assert!(asked.should_ask());
        let board = find("linkedin").unwrap();
        // Another site, or the sign-in page itself, can't answer for the user.
        asked.observe(board, r#"{"url":"https://evil.example/","state":"unknown","confirmed":true}"#);
        asked.observe(board, r#"{"url":"https://www.linkedin.com/login","state":"signed-out","confirmed":true}"#);
        assert!(!asked.is_signed_in());
        asked.observe(board, r#"{"url":"https://www.linkedin.com/","state":"signed-out","confirmed":true}"#);
        assert!(asked.is_signed_in() && !asked.should_ask());
        assert_eq!(asked.outcome(), Some(true));
    }

    #[test]
    fn no_clear_answer_keeps_the_saved_state() {
        let google = ("https://accounts.google.com/o/oauth2/auth", "signed-in");
        let loading = ("https://www.linkedin.com/feed/", "unknown");
        assert_eq!(watch(&[]).outcome(), None);
        assert_eq!(watch(&[google, google, loading, loading, FEED]).outcome(), None);
        let mut broken = SignInWatch::default();
        broken.observe(find("linkedin").unwrap(), "null");
        assert_eq!(broken.outcome(), None);
    }

    #[test]
    fn ids_match_the_web_list() {
        let ids: Vec<_> = BOARDS.iter().map(|b| b.id).collect();
        assert_eq!(ids, ["linkedin", "wttj", "hellowork", "jobsthatmakesense"]);
        assert!(find("indeed").is_none());
    }
}
