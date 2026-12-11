import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
mock.module('@/lib/supabase/browser', { namedExports: { createAccountBrowserClient: () => null } });
mock.module('next/navigation', { namedExports: { useRouter: () => ({ refresh() {} }) } });
const { actionForMessage } = await import('../components/accounts/SessionSync.tsx');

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

test('SessionSync never reloads the document on tab return or history restore', async () => {
  const { readFileSync } = await import('node:fs');
  const source = readFileSync('components/accounts/SessionSync.tsx', 'utf8');
  const handlers = source.slice(source.indexOf('let last = 0'));
  assert.doesNotMatch(handlers, /location\.reload/);
  assert.match(handlers, /router\.refresh\(\)/);
});
