import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
let user = null;
let profile = null;
let profileError = null;
const client = {
  auth: { getUser: async () => ({ data: { user }, error: null }) },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: profile, error: profileError }) }) }) }),
};
mock.module('../lib/supabase/server.ts', { namedExports: { createAccountClient: async () => client } });
const { getAccountState, getActiveAccount } = await import('../lib/accounts/identity.ts');
test('account state preserves verified identity without granting tracker eligibility', async () => {
  assert.equal(await getAccountState(true), null);
  user = { id: 'owner', email_confirmed_at: '2026-12-06', is_anonymous: false };
  assert.equal((await getAccountState(true)).user.id, 'owner');
  assert.equal((await getAccountState(true)).profile, null);
  assert.equal(await getActiveAccount(true), null);
  profile = { user_id: 'owner', deletion_requested_at: '2026-12-06' };
  assert.equal((await getAccountState(true)).profile, null);
  assert.equal(await getActiveAccount(true), null);
  profile = { user_id: 'owner', deletion_requested_at: null };
  assert.equal((await getActiveAccount(true)).profile, profile);
  profileError = { message: 'unavailable' };
  await assert.rejects(getAccountState(true), /Account unavailable/);
  profileError = null;
  user.is_anonymous = true;
  assert.equal(await getAccountState(true), null);
  user.is_anonymous = false;
  user.email_confirmed_at = null;
  assert.equal(await getAccountState(true), null);
});
