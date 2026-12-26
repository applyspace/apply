//! Offers the user keeps while searching on a job board. The board's own search page opens in an app
//! window with the user's session; `board_keep.js` adds a bar to a job page, and only a click on it reads
//! the offer on screen. The offer waits here until the hosted app takes it and saves it to the user's list.
//! Result lists are never read, no page is opened by the app itself, and cookies are never read.

use serde::{Deserialize, Serialize};
use std::sync::{Mutex, MutexGuard};
use url::Url;

use crate::boards::Board;
use crate::site_data::belongs_to;

const MAX_TEXT: usize = 300;
const MAX_DESCRIPTION: usize = 20_000;
/// Offers waiting for the app; more than a user can click while a page reloads.
const MAX_WAITING: usize = 20;

/// An offer as read on the board's page. The hosted app checks it again before saving.
#[derive(Debug, Default, Clone, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct BoardOffer {
    /// Set by the page at the click, used to answer that same click.
    pub id: u64,
    pub board: String,
    pub url: String,
    pub title: String,
    pub company: String,
    pub location: String,
    pub contract: String,
    pub salary: String,
    pub description: String,
    pub posted_at: String,
}

fn cut(text: &str, max: usize) -> String {
    text.trim().chars().take(max).collect()
}

/// Search page the hosted app asks for: https, on the board's own domain.
pub fn search_url(board: &Board, raw: &str) -> Option<Url> {
    let url = Url::parse(raw).ok()?;
    is_board_page(board, &url).then_some(url)
}

pub fn is_board_page(board: &Board, url: &Url) -> bool {
    url.scheme() == "https" && url.host_str().is_some_and(|host| belongs_to(host, board.domain))
}

/// Script evaluated in the search window; its value is the offer to keep, or null.
pub fn keep_js(board: &Board) -> String {
    include_str!("board_keep.js").replace("{{BOARD}}", board.id)
}

/// Script that tells the bar what became of the offer.
pub fn done_js(id: u64, saved: bool) -> String {
    format!("window.__applyKeep && window.__applyKeep.done({id}, {saved})")
}

/// Takes the JSON value of `keep_js`: `None` when there is nothing to keep or the offer is not usable.
pub fn parse(board: &Board, report: &str) -> Option<BoardOffer> {
    let read = serde_json::from_str::<Option<BoardOffer>>(report).ok()??;
    let url = search_url(board, &read.url)?;
    let offer = BoardOffer {
        id: read.id,
        board: board.id.to_string(),
        url: url.to_string(),
        title: cut(&read.title, MAX_TEXT),
        company: cut(&read.company, MAX_TEXT),
        location: cut(&read.location, MAX_TEXT),
        contract: cut(&read.contract, MAX_TEXT),
        salary: cut(&read.salary, MAX_TEXT),
        description: cut(&read.description, MAX_DESCRIPTION),
        posted_at: cut(&read.posted_at, MAX_TEXT),
    };
    (!offer.title.is_empty() && !offer.company.is_empty()).then_some(offer)
}

/// Offers waiting for the hosted app. Taking them clears them.
#[derive(Default)]
pub struct OfferInbox(Mutex<Vec<BoardOffer>>);

impl OfferInbox {
    fn lock(&self) -> MutexGuard<'_, Vec<BoardOffer>> {
        self.0.lock().unwrap_or_else(|e| e.into_inner())
    }
    pub fn put(&self, offer: BoardOffer) {
        let mut offers = self.lock();
        offers.push(offer);
        let extra = offers.len().saturating_sub(MAX_WAITING);
        offers.drain(..extra);
    }
    pub fn take(&self) -> Vec<BoardOffer> {
        std::mem::take(&mut *self.lock())
    }
    pub fn is_waiting(&self, id: u64) -> bool {
        self.lock().iter().any(|o| o.id == id)
    }
    /// Forgets an offer nobody took. True when it was still there.
    pub fn drop_offer(&self, id: u64) -> bool {
        let mut offers = self.lock();
        let before = offers.len();
        offers.retain(|o| o.id != id);
        offers.len() < before
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::boards::find;

    #[test]
    fn opens_only_https_pages_of_the_board() {
        let board = find("linkedin").unwrap();
        assert!(search_url(board, "https://www.linkedin.com/jobs/search/?keywords=designer").is_some());
        assert!(search_url(board, "http://www.linkedin.com/jobs/").is_none());
        assert!(search_url(board, "https://linkedin.com.evil.test/jobs/").is_none());
        assert!(search_url(board, "https://www.hellowork.com/").is_none());
        assert!(search_url(board, "javascript:alert(1)").is_none());
    }

    #[test]
    fn keeps_the_offer_on_screen() {
        let board = find("hellowork").unwrap();
        let offer = parse(
            board,
            r#"{"id":7,"board":"x","url":"https://www.hellowork.com/fr-fr/emplois/12.html","title":" Designer ","company":"Acme","postedAt":"2026-12-01"}"#,
        )
        .unwrap();
        assert_eq!((offer.id, offer.board.as_str(), offer.title.as_str()), (7, "hellowork", "Designer"));
        assert_eq!(offer.posted_at, "2026-12-01");
        assert_eq!(offer.location, "");
    }

    #[test]
    fn ignores_nothing_and_unusable_offers() {
        let board = find("hellowork").unwrap();
        for report in [
            "null",
            "",
            "{}",
            r#"{"id":1,"url":"https://www.hellowork.com/a","title":"Designer","company":" "}"#,
            r#"{"id":1,"url":"https://evil.test/a","title":"Designer","company":"Acme"}"#,
        ] {
            assert_eq!(parse(board, report), None, "{report}");
        }
    }

    #[test]
    fn long_text_is_cut() {
        let board = find("wttj").unwrap();
        let report = serde_json::json!({
            "id": 1, "url": "https://www.welcometothejungle.com/fr/companies/a/jobs/b",
            "title": "é".repeat(1000), "company": "Acme", "description": "x".repeat(50_000),
        });
        let offer = parse(board, &report.to_string()).unwrap();
        assert_eq!(offer.title.chars().count(), MAX_TEXT);
        assert_eq!(offer.description.len(), MAX_DESCRIPTION);
    }

    #[test]
    fn inbox_hands_an_offer_over_once() {
        let inbox = OfferInbox::default();
        inbox.put(BoardOffer { id: 1, ..Default::default() });
        inbox.put(BoardOffer { id: 2, ..Default::default() });
        assert!(inbox.is_waiting(1));
        assert!(inbox.drop_offer(1));
        assert!(!inbox.drop_offer(1));
        assert_eq!(inbox.take().iter().map(|o| o.id).collect::<Vec<_>>(), [2]);
        assert!(inbox.take().is_empty());
    }
}
