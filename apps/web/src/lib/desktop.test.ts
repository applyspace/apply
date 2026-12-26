import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DESKTOP_AUTH_BRIDGE, desktopAuthBridge } from './desktop.ts';

test('sign-in comes back to the production domain it started on', () => {
  assert.equal(desktopAuthBridge('https://get-apply.app'), 'https://get-apply.app/auth/desktop');
  assert.equal(desktopAuthBridge('https://applyspace.app'), 'https://applyspace.app/auth/desktop');
});

test('any other origin uses the main domain', () => {
  for (const origin of ['http://localhost:3000', 'https://apply-git-x.vercel.app', 'https://get-apply.app.evil.com']) {
    assert.equal(desktopAuthBridge(origin), DESKTOP_AUTH_BRIDGE);
  }
});
