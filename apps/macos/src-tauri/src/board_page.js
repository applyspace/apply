// Runs in a job board window while the user signs in (see boards.rs). Says whether the page still offers
// to sign in. Looks at visible links, labels and password fields only: no cookie, storage or form value is read.
(function () {
  var SIGN_IN_PATH = /\/(login|signin|sign-in|connexion|se-connecter)([/.]|$)/i;
  var SIGN_IN_TEXT = /^(log ?in|sign ?in|join now|se connecter|connexion|s.identifier|je me connecte|me connecter)$/i;
  var SIGN_OUT_TEXT = /^(log ?out|sign ?out|se déconnecter|déconnexion|me déconnecter)$/i;
  // Below this a page is still loading, or is a security check: no answer yet.
  var MIN_CONTROLS = 5;

  function visible(el) {
    return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  }
  function label(el) {
    return (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  }
  // Footers keep sign-in links for everyone, signed in or not (candidates and recruiters).
  function inFooter(el) {
    return Boolean(el.closest('footer, [role="contentinfo"]'));
  }
  // A link to the sign-in of another site (a recruiter space, for example) says nothing about this one.
  function goesToSignIn(el) {
    return el.tagName === 'A' && el.host === location.host && SIGN_IN_PATH.test(el.pathname);
  }
  function some(list, test) {
    return Array.prototype.some.call(list, test);
  }

  var state = 'unknown';
  if (document.readyState !== 'loading' && document.body) {
    var controls = document.querySelectorAll('a[href], button, [role="button"]');
    var shown = Array.prototype.filter.call(controls, visible);
    // Some boards use plain elements as buttons: read the innermost labels too.
    var labels = Array.prototype.filter.call(document.body.querySelectorAll('a, button, span, div, li, p'), function (el) {
      return (el.childElementCount === 0 || el.matches('a, button')) && el.textContent.length < 60 && visible(el) && !inFooter(el);
    });

    if (some(document.querySelectorAll('input[type="password"]'), visible)) state = 'signed-out';
    else if (some(labels, function (el) { return SIGN_OUT_TEXT.test(label(el)); })) state = 'signed-in';
    else if (
      some(labels, function (el) { return SIGN_IN_TEXT.test(label(el)); }) ||
      some(shown, function (el) { return !inFooter(el) && (goesToSignIn(el) || SIGN_IN_TEXT.test(label(el))); })
    ) state = 'signed-out';
    // A sign-in link folded in a closed menu: can't tell.
    else if (some(controls, function (el) { return !inFooter(el) && goesToSignIn(el); })) state = 'unknown';
    else if (shown.length >= MIN_CONTROLS) state = 'signed-in';
  }
  return { url: location.href, state: state, confirmed: window.__applySignInConfirmed === true };
})()
