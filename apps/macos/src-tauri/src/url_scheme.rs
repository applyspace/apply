//! Makes this app the macOS default handler for the sign-in link scheme (applyspace://).
//!
//! The old Electron app used the same scheme, and a dev run of it registers the bare Electron
//! binary as the default handler: the browser then hands the sign-in back to "Electron" instead
//! of Apply. A packaged build claims the scheme again at every launch, as Electron did.
//! Plain CoreFoundation / LaunchServices calls, no extra crate.

#[cfg(target_os = "macos")]
mod imp {
    use std::ffi::{c_char, c_void, CString};

    type CFStringRef = *const c_void;
    const KCF_STRING_ENCODING_UTF8: u32 = 0x0800_0100;

    #[link(name = "CoreFoundation", kind = "framework")]
    extern "C" {
        fn CFStringCreateWithCString(
            alloc: *const c_void,
            s: *const c_char,
            encoding: u32,
        ) -> CFStringRef;
        fn CFRelease(cf: *const c_void);
    }

    #[link(name = "CoreServices", kind = "framework")]
    extern "C" {
        fn LSSetDefaultHandlerForURLScheme(scheme: CFStringRef, bundle_id: CFStringRef) -> i32;
    }

    fn cf_string(value: &str) -> Option<CFStringRef> {
        let c = CString::new(value).ok()?;
        // SAFETY: c is a valid NUL-terminated string for the duration of the call.
        let s = unsafe {
            CFStringCreateWithCString(std::ptr::null(), c.as_ptr(), KCF_STRING_ENCODING_UTF8)
        };
        (!s.is_null()).then_some(s)
    }

    /// Returns the LaunchServices status (0 = done).
    pub fn claim(scheme: &str, bundle_id: &str) -> i32 {
        let (Some(s), Some(b)) = (cf_string(scheme), cf_string(bundle_id)) else {
            return -1;
        };
        // SAFETY: both are valid CFStrings created above and released right after.
        unsafe {
            let status = LSSetDefaultHandlerForURLScheme(s, b);
            CFRelease(s);
            CFRelease(b);
            status
        }
    }
}

#[cfg(target_os = "macos")]
pub use imp::claim;

#[cfg(not(target_os = "macos"))]
pub fn claim(_scheme: &str, _bundle_id: &str) -> i32 {
    0
}
