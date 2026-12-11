import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
let account = null;
mock.module('../lib/accounts/identity.ts', { namedExports: {
  getAccountState: async () => account,
  getAccountIdentity: async () => account,
} });
mock.module('@/components/accounts/SessionSync', { namedExports: { SessionSync: () => null } });
mock.module('@/components/accounts/LogoutButton', { namedExports: {
  LogoutButton: ({ scope }) => createElement('button', { 'data-scope': scope }, scope === 'local' ? 'Cerrar sesión' : 'Cerrar sesión en todos los dispositivos'),
} });
mock.module('next/link', { defaultExport: ({ href, children, className }) => createElement('a', { href, className }, children) });
mock.module('next/navigation', { namedExports: { redirect: path => { throw new Error(`redirect:${path}`); } } });
const { default: AccountPage } = await import('../app/cuenta/page.tsx');

const render = async () => renderToStaticMarkup(await AccountPage());
const user = { id: 'u1', email: 'learner@example.test' };

test('Mi cuenta: signed-out visitors go to sign-in', async () => {
  account = null;
  await assert.rejects(AccountPage(), /redirect:\/acceder/);
});

test('Mi cuenta: active profile gets Mi carnet as the yellow primary action', async () => {
  account = { client: {}, user, profile: {} };
  const html = await render();
  const link = html.match(/<a href="\/mi-carnet" class="([^"]+)"/);
  assert.ok(link, 'Ir a Mi carnet links to the tracker');
  assert.match(link[1], /bg-primary/);
  assert.ok(html.indexOf('Ir a Mi carnet') < html.indexOf('Cerrar sesión'));
});

test('Mi cuenta: privacy group, plain export label and both logout scopes', async () => {
  account = { client: {}, user, profile: {} };
  const html = await render();
  assert.match(html, /Privacidad y datos/);
  assert.match(html, /<a href="\/api\/account\/export" download="" [^>]*>[\s\S]*?Descargar mis datos</);
  assert.doesNotMatch(html, /JSON/);
  assert.doesNotMatch(html, /observatorio/i);
  assert.match(html, /data-scope="local">Cerrar sesión</);
  assert.match(html, /data-scope="global">Cerrar sesión en todos los dispositivos</);
  assert.match(html, /href="\/cuenta\/eliminar"/);
});

test('Mi cuenta: inactive or pending-deletion profile keeps export and deletion, not the tracker', async () => {
  account = { client: {}, user, profile: null };
  const html = await render();
  assert.doesNotMatch(html, /href="\/mi-carnet"/);
  assert.match(html, /todavía no está activo/);
  assert.match(html, /href="\/api\/account\/export"/);
  assert.match(html, /href="\/cuenta\/eliminar"/);
});
