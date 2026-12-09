//! OAuth return from the system browser. Rules carried over from the Electron shell
//! (apps/desktop/src/main/deepLink.ts and authInbox.ts): only `applyspace://auth/callback`
//! is accepted, only the one-time `code` crosses to the web page, a code is handed over once,
//! and the log never sees a code, a token or a URL.

use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use url::Url;

pub const AUTH_SCHEME: &str = "applyspace";

/// What the web page may receive. Same JSON shape as the Electron bridge: `{ code }` or `{ error: true }`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(untagged)]
pub enum AuthCallback {
    Code { code: String },
    Error { error: bool },
}

/// Supabase PKCE codes are short URL-safe strings; reject anything else.
fn is_valid_code(code: &str) -> bool {
    (8..=512).contains(&code.len())
        && code
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'.' | b'_' | b'~' | b'-'))
}

/// Reduce an `applyspace://auth/callback?code=...` URL to what the page may see.
/// Returns None for anything that is not our callback.
pub fn parse_auth_callback(raw: &str) -> Option<AuthCallback> {
    let url = Url::parse(raw).ok()?;
    if url.scheme() != AUTH_SCHEME || url.host_str() != Some("auth") || url.path() != "/callback" {
        return None;
    }
    let code = url
        .query_pairs()
        .find(|(key, _)| key == "code")
        .map(|(_, value)| value.into_owned());
    Some(match code {
        Some(code) if is_valid_code(&code) => AuthCallback::Code { code },
        _ => AuthCallback::Error { error: true },
    })
}

/// Holds the latest callback until the page takes it. Taking clears it, so a code is used once.
#[derive(Default)]
pub struct AuthInbox(Mutex<Option<AuthCallback>>);

impl AuthInbox {
    pub fn put(&self, callback: AuthCallback) {
        *self.0.lock().unwrap_or_else(|e| e.into_inner()) = Some(callback);
    }
    pub fn take(&self) -> Option<AuthCallback> {
        self.0.lock().unwrap_or_else(|e| e.into_inner()).take()
    }
    pub fn is_waiting(&self) -> bool {
        self.0.lock().unwrap_or_else(|e| e.into_inner()).is_some()
    }
    pub fn reset(&self) {
        self.take();
    }
}

/// Stages the page may report to the auth log (same list as the Electron shell).
pub const AUTH_STAGES: &[&str] = &[
    "sign-in-start",
    "open-browser-failed",
    "no-return-timeout",
    "callback-taken",
    "callback-invalid",
    "exchange-start",
    "exchange-ok",
    "exchange-error",
    "exchange-timeout",
];

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AuthReport {
    pub stage: String,
    pub error_name: Option<String>,
    pub status: Option<u16>,
}

/// One log line from a page report, or None when the report is outside the fixed vocabulary.
/// Error names are kept only when they look like an identifier (`AuthApiError`), never free text.
pub fn report_line(report: &AuthReport) -> Option<String> {
    if !AUTH_STAGES.contains(&report.stage.as_str()) {
        return None;
    }
    let mut line = format!("stage={}", report.stage);
    if let Some(name) = &report.error_name {
        let safe = !name.is_empty() && name.len() <= 64 && name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_');
        line.push_str(&format!(" error={}", if safe { name.as_str() } else { "other" }));
    }
    if let Some(status) = report.status {
        line.push_str(&format!(" status={status}"));
    }
    Some(line)
}

/// URLs the system browser may be asked to open: web pages and mail only.
pub fn is_openable_external(raw: &str) -> bool {
    match Url::parse(raw) {
        Ok(url) => matches!(url.scheme(), "https" | "mailto") || (url.scheme() == "http" && cfg!(debug_assertions)),
        Err(_) => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const CODE: &str = "3f2a9c1e-7b4d-4e8a-9d52-0c6f1a8b7e34";

    #[test]
    fn accepts_our_callback() {
        assert_eq!(
            parse_auth_callback(&format!("applyspace://auth/callback?code={CODE}")),
            Some(AuthCallback::Code { code: CODE.into() })
        );
    }

    #[test]
    fn ignores_other_links() {
        assert_eq!(parse_auth_callback("https://applyspace.app/auth/callback?code=abcdefgh"), None);
        assert_eq!(parse_auth_callback("applyspace://other/callback?code=abcdefgh"), None);
        assert_eq!(parse_auth_callback("applyspace://auth/elsewhere?code=abcdefgh"), None);
        assert_eq!(parse_auth_callback("not a url"), None);
    }

    #[test]
    fn flags_missing_or_bad_codes() {
        let error = Some(AuthCallback::Error { error: true });
        assert_eq!(parse_auth_callback("applyspace://auth/callback"), error);
        assert_eq!(parse_auth_callback("applyspace://auth/callback?code=short"), error);
        assert_eq!(parse_auth_callback("applyspace://auth/callback?code=%3Cscript%3Ealert(1)%3C%2Fscript%3E"), error);
    }

    #[test]
    fn serialises_like_the_electron_bridge() {
        let code = serde_json::to_string(&AuthCallback::Code { code: "abc".into() }).unwrap();
        assert_eq!(code, r#"{"code":"abc"}"#);
        let error = serde_json::to_string(&AuthCallback::Error { error: true }).unwrap();
        assert_eq!(error, r#"{"error":true}"#);
    }

    #[test]
    fn a_code_is_handed_over_once() {
        let inbox = AuthInbox::default();
        inbox.put(AuthCallback::Code { code: CODE.into() });
        assert!(inbox.is_waiting());
        assert!(inbox.take().is_some());
        assert!(inbox.take().is_none());
        inbox.put(AuthCallback::Error { error: true });
        inbox.reset();
        assert!(!inbox.is_waiting());
    }

    #[test]
    fn log_lines_stay_in_the_vocabulary() {
        let ok = AuthReport { stage: "exchange-error".into(), error_name: Some("AuthApiError".into()), status: Some(400) };
        assert_eq!(report_line(&ok).as_deref(), Some("stage=exchange-error error=AuthApiError status=400"));
        let free_text = AuthReport { stage: "exchange-error".into(), error_name: Some("code abc leaked".into()), status: None };
        assert_eq!(report_line(&free_text).as_deref(), Some("stage=exchange-error error=other"));
        let unknown = AuthReport { stage: "anything".into(), error_name: None, status: None };
        assert_eq!(report_line(&unknown), None);
    }

    #[test]
    fn opens_only_web_and_mail_links() {
        assert!(is_openable_external("https://accounts.google.com/o/oauth2"));
        assert!(is_openable_external("mailto:hello@applyspace.app"));
        assert!(!is_openable_external("file:///etc/passwd"));
        assert!(!is_openable_external("javascript:alert(1)"));
    }
}
