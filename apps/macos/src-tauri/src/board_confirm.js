// Added to a job board page when board_page.js can't tell that the user is signed in: a small bar that lets
// them say so. The click only sets a flag that board_page.js reports. Closed shadow root: styles stay apart.
(function () {
  var ID = 'apply-sign-in-confirm';
  if (!document.body || document.getElementById(ID)) return;
  var fr = /^fr/i.test(document.documentElement.lang || navigator.language);

  var host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647';
  var bar = document.createElement('div');
  bar.style.cssText =
    'display:flex;align-items:center;gap:12px;padding:8px 8px 8px 16px;border-radius:14px;background:#fff;color:#0c0a09;' +
    'border:1px solid #e7e5e4;box-shadow:0 8px 30px rgba(0,0,0,.16);font:500 13px -apple-system,system-ui,sans-serif;white-space:nowrap';
  var text = document.createElement('span');
  text.textContent = fr ? 'Vous êtes connecté à votre compte ?' : 'Signed in to your account?';
  var button = document.createElement('button');
  button.type = 'button';
  button.textContent = fr ? 'Oui, revenir à Apply' : 'Yes, back to Apply';
  button.style.cssText =
    'height:32px;padding:0 12px;border:0;border-radius:8px;background:#0c0a09;color:#fff;font:inherit;cursor:pointer';
  button.addEventListener('click', function () {
    window.__applySignInConfirmed = true;
    button.disabled = true;
    button.style.opacity = '.5';
  });
  bar.append(text, button);
  host.attachShadow({ mode: 'closed' }).append(bar);
  document.body.append(host);
})()
