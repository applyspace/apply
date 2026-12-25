// Runs in a job board window while the user signs in (see boards.rs). Says whether the page still offers
// to sign in. Looks at visible links, buttons and password fields only: no cookie, storage or form value is read.
(function () {
  var SIGN_IN_HREF = /(\/|=)(login|signin|sign-in|connexion|se-connecter)([/?.#]|$)/i;
  var SIGN_IN_TEXT = /^(log ?in|sign ?in|join now|se connecter|connexion|s.identifier|je me connecte|me connecter)$/i;
  // Below this a page is still loading, or is a security check: no answer yet.
  var MIN_CONTROLS = 5;

  function visible(el) {
    if (!el.getClientRects().length) return false;
    return getComputedStyle(el).visibility !== 'hidden';
  }

  var state = 'unknown';
  if (document.readyState !== 'loading' && document.body) {
    var controls = Array.prototype.filter.call(document.querySelectorAll('a[href], button, [role="button"]'), visible);
    var offersSignIn = controls.some(function (el) {
      var text = (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      return SIGN_IN_TEXT.test(text) || SIGN_IN_HREF.test(el.getAttribute('href') || '');
    });
    var asksPassword = Array.prototype.some.call(document.querySelectorAll('input[type="password"]'), visible);
    if (offersSignIn || asksPassword) state = 'signed-out';
    else if (controls.length >= MIN_CONTROLS) state = 'signed-in';
  }
  return { url: location.href, state: state };
})()
