//! Erases what a website stored in the app's web data (cookies, storage, cache) without reading it:
//! WebKit lists its records by domain name and removes the ones we name.

#[cfg(target_os = "macos")]
mod imp {
    use block2::RcBlock;
    use objc2::MainThreadMarker;
    use objc2_foundation::NSArray;
    use objc2_web_kit::{WKWebsiteDataRecord, WKWebsiteDataStore};
    use std::ptr::NonNull;
    use std::sync::mpsc::Sender;

    /// Must run on the main thread. Sends `true` once WebKit has erased the domain's records.
    pub fn erase(domain: &'static str, done: Sender<bool>) {
        let Some(mtm) = MainThreadMarker::new() else {
            let _ = done.send(false);
            return;
        };
        // SAFETY: main thread (mtm), and WebKit calls the completion handlers back on the main thread.
        unsafe {
            let store = WKWebsiteDataStore::defaultDataStore(mtm);
            let types = WKWebsiteDataStore::allWebsiteDataTypes(mtm);
            let (store_in, types_in) = (store.clone(), types.clone());
            let on_records = RcBlock::new(move |records: NonNull<NSArray<WKWebsiteDataRecord>>| {
                let matching: Vec<_> = records
                    .as_ref()
                    .to_vec()
                    .into_iter()
                    .filter(|r| super::belongs_to(&r.displayName().to_string(), domain))
                    .collect();
                let done = done.clone();
                let on_removed = RcBlock::new(move || {
                    let _ = done.send(true);
                });
                store_in.removeDataOfTypes_forDataRecords_completionHandler(
                    &types_in,
                    &NSArray::from_retained_slice(&matching),
                    &on_removed,
                );
            });
            store.fetchDataRecordsOfTypes_completionHandler(&types, &on_records);
        }
    }
}

#[cfg(target_os = "macos")]
pub use imp::erase;

/// The app ships on macOS only: elsewhere nothing is erased, and the caller is told so.
#[cfg(not(target_os = "macos"))]
pub fn erase(_domain: &'static str, done: std::sync::mpsc::Sender<bool>) {
    let _ = done.send(false);
}

/// True when `host` is `domain` or one of its subdomains.
pub fn belongs_to(host: &str, domain: &str) -> bool {
    host == domain || host.strip_suffix(domain).is_some_and(|sub| sub.ends_with('.'))
}

#[cfg(test)]
mod tests {
    use super::belongs_to;

    #[test]
    fn only_the_domain_and_its_subdomains_match() {
        assert!(belongs_to("linkedin.com", "linkedin.com"));
        assert!(belongs_to("www.linkedin.com", "linkedin.com"));
        assert!(!belongs_to("evil-linkedin.com", "linkedin.com"));
        assert!(!belongs_to("applyspace.app", "linkedin.com"));
        assert!(!belongs_to("linkedin.com.evil.app", "linkedin.com"));
    }
}
