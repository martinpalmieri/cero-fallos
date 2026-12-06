import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
mock.module('@supabase/ssr', { namedExports: { createServerClient: (_url, _key, options) => ({
  auth: { getClaims: async () => {
    options.cookies.setAll([{ name: 'first', value: 'refreshed', options: { path: '/' } }], { 'Cache-Control': 'private, no-store' });
    options.cookies.setAll([{ name: 'second', value: 'chunk', options: { path: '/' } }], {});
    assert.equal(options.cookies.getAll().find(cookie => cookie.name === 'first').value, 'refreshed');
    return { data: { claims: null }, error: null };
  } },
}) } });
const { proxy } = await import('../proxy.ts');
test('proxy preserves every refreshed cookie and private headers through response recreation', async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.invalid';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test';
  const response = await proxy(new NextRequest('https://preview.example.test/cuenta'));
  assert.equal(response.cookies.get('first').value, 'refreshed');
  assert.equal(response.cookies.get('second').value, 'chunk');
  assert.match(response.headers.get('cache-control'), /private, no-store/);
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
});
