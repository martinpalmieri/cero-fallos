// Destructive test identities ONLY in a disposable local Supabase stack.
// Never consumes the app's .env.local or hosted credentials.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
const url = process.env.ACCOUNT_TEST_URL;
const key = process.env.ACCOUNT_TEST_PUBLIC_KEY;
const adminKey = process.env.ACCOUNT_TEST_SERVICE_KEY;
if (!url || !key || !adminKey || !['localhost', '127.0.0.1'].includes(new URL(url).hostname)) throw new Error('Requires explicitly configured disposable LOCAL Supabase');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, adminKey, options);
const anon = createClient(url, key, options);
const users = [];
try {
  const blockedEmail = `closed-${randomUUID()}@example.test`;
  assert.ok((await anon.auth.signUp({ email: blockedEmail, password: randomUUID() + randomUUID() })).error, 'direct public signup stays disabled');
  assert.ok((await anon.auth.signInWithOtp({ email: blockedEmail, options: { shouldCreateUser: true } })).error, 'public OTP cannot bypass signup closure');
  for (let i = 0; i < 3; i++) {
    const email = `rls-${randomUUID()}@example.test`;
    const password = randomUUID() + randomUUID();
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    assert.equal(error, null, 'create isolated identity');
    users.push({ id: data.user.id, email });
    const client = createClient(url, key, options);
    const login = await client.auth.signInWithPassword({ email, password });
    assert.equal(login.error, null, 'test identity login');
    users[i].client = client;
    users[i].jwt = login.data.session.access_token;
    if (i < 2) {
      const timestamp = new Date().toISOString();
      const inserted = await admin.from('profiles').insert({ user_id: data.user.id, eligibility_attested_at: timestamp, notice_acknowledged_at: timestamp, notice_version: 'test' });
      assert.equal(inserted.error, null, 'operator inserts profile');
    }
  }
  const [a, b, missing] = users;
  assert.ok((await anon.from('profiles').select('*')).error, 'anonymous SELECT denied');
  const own = await a.client.from('profiles').select('*');
  assert.equal(own.error, null); assert.deepEqual(own.data.map(row => row.user_id), [a.id]);
  assert.deepEqual((await a.client.from('profiles').select('*').eq('user_id', b.id)).data, []);
  for (const user of users) {
    assert.ok((await user.client.from('profiles').insert({ user_id: b.id })).error, 'spoofed INSERT denied');
    assert.ok((await user.client.from('profiles').update({ notice_version: 'spoofed' }).eq('user_id', user.id)).error, 'audit UPDATE denied');
    assert.ok((await user.client.from('profiles').delete().eq('user_id', b.id)).error, 'DELETE denied');
  }
  await missing.client.auth.updateUser({ data: { role: 'admin', eligible: true } });
  assert.deepEqual((await missing.client.from('profiles').select('*')).data, [], 'metadata grants no access');
  assert.equal((await admin.from('profiles').update({ deletion_requested_at: new Date().toISOString() }).eq('user_id', a.id)).error, null);
  assert.deepEqual((await a.client.from('profiles').select('*')).data, [], 'pending deletion blocks old JWT');
  assert.equal((await admin.auth.admin.deleteUser(a.id)).error, null);
  const stale = createClient(url, key, { ...options, global: { headers: { Authorization: `Bearer ${a.jwt}` } } });
  const staleRows = await stale.from('profiles').select('*');
  assert.ok(staleRows.error || staleRows.data.length === 0, 'deleted JWT cannot read records');
  const removed = await admin.from('profiles').select('*').eq('user_id', a.id);
  assert.deepEqual(removed.data, [], 'profile cascades after Auth deletion');
  console.log('PASS local Data API: anonymous, owner, other owner, missing profile, immutable fields, metadata spoofing, pending/deleted JWT, cascade');
} finally {
  for (const user of users) await admin.auth.admin.deleteUser(user.id);
}
