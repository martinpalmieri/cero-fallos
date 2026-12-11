import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
mock.module('@/lib/supabase/browser', { namedExports: { createAccountBrowserClient: () => null } });
mock.module('next/navigation', { namedExports: { useRouter: () => ({ refresh() {} }) } });
const { actionForMessage, revalidationDecision, REVALIDATE_GAP_MS } = await import('../components/accounts/SessionSync.tsx');

test('sign-out or deletion in another tab leaves private pages with a full navigation', () => {
  assert.equal(actionForMessage({ type: 'signed-out', from: 'other' }, 'me'), 'leave');
});

test('a sign-in in another tab (maybe another account) restarts the page', () => {
  assert.equal(actionForMessage({ type: 'signed-in', from: 'other' }, 'me'), 'reload');
});

test('a tab ignores its own messages', () => {
  assert.equal(actionForMessage({ type: 'signed-out', from: 'me' }, 'me'), 'ignore');
  assert.equal(actionForMessage({ type: 'signed-in', from: 'me' }, 'me'), 'ignore');
});

test('unknown or older messages fail safe to a fresh page', () => {
  assert.equal(actionForMessage('changed', 'me'), 'reload');
  assert.equal(actionForMessage(null, 'me'), 'reload');
});

const decide = (o) => revalidationDecision({ unsaved: false, online: true, sinceLast: Infinity, ...o });

test('a tab return with unsaved input defers the check instead of skipping it', () => {
  assert.equal(decide({ reason: 'visible', unsaved: true }), 'defer');
  assert.equal(decide({ reason: 'online', unsaved: true }), 'defer');
  // Saved or discarded: the deferred check runs at once, even right after another.
  assert.equal(decide({ reason: 'deferred', sinceLast: 0 }), 'now');
  assert.equal(decide({ reason: 'deferred', unsaved: true }), 'defer');
});

test('a back/forward-cache restore is always checked, unsaved input or not', () => {
  assert.equal(decide({ reason: 'restored' }), 'now');
  assert.equal(decide({ reason: 'restored', unsaved: true }), 'now');
  assert.equal(decide({ reason: 'restored', online: false, sinceLast: 0 }), 'now');
});

test('offline checks wait for the connection; near-duplicate tab returns are skipped', () => {
  assert.equal(decide({ reason: 'visible', online: false }), 'defer');
  assert.equal(decide({ reason: 'visible', sinceLast: REVALIDATE_GAP_MS - 1 }), 'skip');
  assert.equal(decide({ reason: 'visible', sinceLast: REVALIDATE_GAP_MS }), 'now');
});

test('tab return and restore revalidate with the router, not a document reload', async () => {
  const { readFileSync } = await import('node:fs');
  const source = readFileSync('components/accounts/SessionSync.tsx', 'utf8');
  const revalidate = source.slice(source.indexOf('revalidate.current = (reason)'), source.indexOf('// The form was saved'));
  assert.match(revalidate, /router\.refresh\(\)/);
  assert.doesNotMatch(revalidate, /location/);
});
