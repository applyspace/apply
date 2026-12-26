// Injected into every page of the main window, before the page's own scripts.
// Exposes `window.apply`, the same bridge the Electron shell exposed (see apps/web/src/lib/desktop.ts),
// but only on the hosted app's origin. Placeholders are filled in by lib.rs.
(function () {
  var APP_ORIGIN = '{{APP_ORIGIN}}';
  var START_URL = '{{START_URL}}';

  // The local launcher page reads this to know where to go.
  window.__APPLY_START_URL__ = START_URL;

  if (location.origin !== APP_ORIGIN || window.apply) return;

  function invoke(cmd, args) {
    var core = window.__TAURI_INTERNALS__;
    if (!core) return Promise.reject(new Error('Desktop bridge unavailable'));
    return core.invoke(cmd, args || {});
  }

  var api = {
    openExternal: function (url) {
      return invoke('open_external', { url: String(url) });
    },
    getInfo: function () {
      return invoke('get_info');
    },
    // The shell only wakes the page up; the page then calls takeAuthCallback.
    onAuthCallback: function (listener) {
      var handler = function () {
        listener();
      };
      window.addEventListener('apply:auth-callback', handler);
      return function () {
        window.removeEventListener('apply:auth-callback', handler);
      };
    },
    takeAuthCallback: function () {
      return invoke('take_auth_callback');
    },
    resetAuth: function () {
      return invoke('reset_auth');
    },
    reportAuth: function (report) {
      invoke('report_auth', { report: report }).catch(function () {});
    },
    // Opens the board's sign-in in an app window; resolves when it closes (true when connected).
    connectBoard: function (boardId) {
      return invoke('connect_board', { boardId: String(boardId) });
    },
    // Erases the board's session on this Mac.
    disconnectBoard: function (boardId) {
      return invoke('disconnect_board', { boardId: String(boardId) });
    },
    getBoardStatuses: function () {
      return invoke('get_board_statuses');
    },
    // Opens the board's search page in an app window, where the user keeps the offers they like.
    searchBoard: function (boardId, url) {
      return invoke('search_board', { boardId: String(boardId), url: String(url) });
    },
    // The shell only wakes the page up; the page then calls takeBoardOffers.
    onBoardOffer: function (listener) {
      var handler = function () {
        listener();
      };
      window.addEventListener('apply:board-offer', handler);
      return function () {
        window.removeEventListener('apply:board-offer', handler);
      };
    },
    takeBoardOffers: function () {
      return invoke('take_board_offers');
    },
    reportBoardOffer: function (boardId, id, saved) {
      return invoke('report_board_offer', { boardId: String(boardId), id: Number(id), saved: Boolean(saved) });
    },
    // A newer version downloaded in the background, or null.
    getUpdate: function () {
      return invoke('get_update');
    },
    onUpdateReady: function (listener) {
      var handler = function () {
        listener();
      };
      window.addEventListener('apply:update-ready', handler);
      return function () {
        window.removeEventListener('apply:update-ready', handler);
      };
    },
    // Installs the downloaded version and restarts the app.
    installUpdate: function () {
      return invoke('install_update');
    },
  };

  Object.defineProperty(window, 'apply', { value: Object.freeze(api), writable: false, configurable: false });
})();
