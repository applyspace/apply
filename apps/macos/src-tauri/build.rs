fn main() {
    // Declaring the app's commands generates one `allow-<command>` permission each, so the
    // capability in capabilities/default.json can grant them to the hosted app by URL.
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "open_external",
            "get_info",
            "take_auth_callback",
            "reset_auth",
            "report_auth",
            "connect_board",
            "disconnect_board",
            "get_board_statuses",
            "search_board",
            "take_board_offers",
            "report_board_offer",
            "get_update",
            "install_update",
        ]),
    ))
    .expect("failed to run tauri-build");
}
