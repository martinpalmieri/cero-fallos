import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
let account = null;
let enabled = false;
let trackerChecks = 0;
let journeyReads = 0;
mock.module('../lib/accounts/identity.ts', { namedExports: {
  getAccountState: async () => account,
  getAccountIdentity: async () => account,
} });
mock.module('../lib/mi-carnet/repository.ts', { namedExports: {
  trackerAvailable: async () => { trackerChecks++; return enabled; },
  listJourneys: async () => { journeyReads++; return []; },
} });
mock.module('../lib/mi-carnet/schema.ts', { namedExports: { todayInSpain: () => '2026-12-06' } });
mock.module('@/components/mi-carnet/Tracker', { namedExports: { Tracker: () => createElement('p', null, 'Private tracker') } });
mock.module('@/components/accounts/AccountShell', { namedExports: {
  AccountShell: ({ children }) => createElement('main', null, children), accountButton: '',
} });
mock.module('@/components/accounts/SessionSync', { namedExports: { SessionSync: () => null } });
mock.module('@/components/accounts/SignInForm', { namedExports: { SignInForm: () => createElement('p', null, 'Sign in') } });
mock.module('../lib/accounts/config.ts', { namedExports: { accountsConfigured: () => true, signupEnabled: () => false } });
mock.module('next/link', { defaultExport: ({ href, children }) => createElement('a', { href }, children) });
mock.module('next/navigation', { namedExports: { redirect: path => { throw new Error(`redirect:${path}`); } } });
const { default: MiCarnet } = await import('../app/mi-carnet/page.tsx');
const { default: SignIn } = await import('../app/acceder/page.tsx');
for (const scenario of [
  { name: 'visitor', account: null, enabled: true, text: 'Acceder a mi cuenta', href: '/acceder', reads: 0 },
  { name: 'verified identity without eligible profile', account: { client: {}, profile: null }, enabled: true, text: 'Has iniciado sesión', href: '/cuenta', reads: 0 },
  { name: 'active profile with rollout closed', account: { client: {}, profile: {} }, enabled: false, text: 'Tu cuenta está lista', href: '/cuenta', reads: 0 },
  { name: 'active profile with rollout open', account: { client: {}, user: { id: 'u1' }, profile: {} }, enabled: true, text: 'Private tracker', reads: 1 },
]) {
  test(`Mi carnet: ${scenario.name}`, async () => {
    account = scenario.account; enabled = scenario.enabled; trackerChecks = 0; journeyReads = 0;
    const html = renderToStaticMarkup(await MiCarnet());
    assert.ok(html.includes(scenario.text));
    if (scenario.href) assert.ok(html.includes(`href="${scenario.href}"`));
    if (account) assert.ok(!html.includes('Acceder a mi cuenta'));
    if (!account?.profile) assert.equal(trackerChecks, 0);
    assert.equal(journeyReads, scenario.reads);
  });
}
test('sign-in redirects verified identities, including inactive profiles, to account management', async () => {
  account = { client: {}, profile: null };
  await assert.rejects(SignIn(), /redirect:\/cuenta/);
  account = { client: {}, profile: {} };
  await assert.rejects(SignIn(), /redirect:\/cuenta/);
  account = null;
  assert.match(renderToStaticMarkup(await SignIn()), /Sign in/);
});
