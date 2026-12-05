// Real destructive integration test, restricted to disposable loopback Supabase.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
const url = process.env.ACCOUNT_TEST_URL;
if (!url || !['localhost', '127.0.0.1'].includes(new URL(url).hostname)) throw new Error('Disposable localhost Supabase required');
const admin = createClient(url, process.env.ACCOUNT_TEST_SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }) },
});
const database = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
const sql = (args) => execFileSync('psql', [database, '-v', 'ON_ERROR_STOP=1', ...args], { timeout: 20000, stdio: 'pipe' });
const cases = [
  { name: 'old tagged unverified', tagged: true, old: true, removed: true },
  { name: 'recent tagged unverified', tagged: true },
  { name: 'old untagged', old: true },
  { name: 'old confirmed tagged', old: true, tagged: true, confirmed: true },
  { name: 'user metadata cannot opt into cleanup', old: true, spoof: true },
  { name: 'old tagged with profile', old: true, tagged: true, profile: true },
  { name: 'old deletion request', confirmed: true, profile: true, pending: true, removed: true },
  { name: 'active profile', confirmed: true, profile: true },
];
const users = [];
try {
  for (const item of cases) {
    const created = await admin.auth.admin.createUser({
      email: `retention-${randomUUID()}@example.test`, email_confirm: !!item.confirmed,
      app_metadata: item.tagged ? { account_source: 'mi-carnet' } : {},
      user_metadata: item.spoof ? { account_source: 'mi-carnet' } : {},
    });
    assert.equal(created.error, null);
    const id = created.data.user.id;
    assert.match(id, /^[a-f0-9-]{36}$/);
    users.push({ ...item, id });
    if (item.old) sql(['-c', `update auth.users set created_at=now()-interval '25 hours' where id='${id}'::uuid`]);
    if (item.profile) {
      const stamp = new Date().toISOString();
      const inserted = await admin.from('profiles').insert({ user_id: id, eligibility_attested_at: stamp, notice_acknowledged_at: stamp, notice_version: 'test', ...(item.pending ? { deletion_requested_at: new Date(Date.now() - 7200000).toISOString() } : {}) });
      assert.equal(inserted.error, null);
    }
  }
  sql(['-f', 'scripts/retention/dry-run.sql']);
  for (const user of users) assert.equal((await admin.auth.admin.getUserById(user.id)).error, null, 'dry run never deletes');
  sql(['-f', 'scripts/retention/cleanup.sql']);
  for (const user of users) {
    const result = await admin.auth.admin.getUserById(user.id);
    assert.equal(!!result.error, !!user.removed, user.name);
    if (user.removed) assert.deepEqual((await admin.from('profiles').select('user_id').eq('user_id', user.id)).data, [], 'profile cascades');
  }
  sql(['-f', 'scripts/retention/cleanup.sql']); // Repeating maintenance is safe.
  console.log('PASS real retention: dry run, scoped age/confirmation/profile checks, metadata spoofing, pending deletion cascade, repeated cleanup');
} finally {
  await Promise.allSettled(users.map(user => admin.auth.admin.deleteUser(user.id)));
}
