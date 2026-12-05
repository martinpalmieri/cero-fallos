// Manual, loopback-only hosted Auth check. No database writes or application rollout.
// Tokens/sessions remain in memory; no request bodies or raw provider errors are logged.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const email = process.env.ACCOUNT_PROBE_EMAIL;
if (!url || new URL(url).hostname !== 'abiogynllijyynitcuqr.supabase.co' || !key || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Explicit reviewed project and test recipient required');
const client = () => createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15000) }) },
});
const access = randomBytes(24).toString('hex');
const origin = 'http://127.0.0.1:3499';
let busy = false;
let sentAt = 0;
let sends = 0;
let redeemed = false;
let attempts = 0;
const evidence = [];
const record = (event) => { const safe = { at: new Date().toISOString(), ...event }; evidence.push(safe); console.log(JSON.stringify(safe)); return safe; };
const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Hosted Auth verification</title>
<style>body{font:18px system-ui;max-width:640px;margin:40px auto;padding:20px}button,input{font:inherit;padding:12px;margin:8px 0}pre{white-space:pre-wrap}</style>
<h1>Hosted Supabase Auth verification</h1><p>Local test only. Enter the emailed code here, never in chat. No code or session token is saved. Successful authentication signs out this test session immediately.</p>
<button id="request">Request OTP and test immediate resend throttle</button>
<form id="verify"><label>Latest email code <input name="token" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6,8}" minlength="6" maxlength="8" required></label><button>Verify code</button></form>
<p>For expiration: request a new code, leave it unused until the configured expiry has elapsed, then verify it. This page reports its age; it does not shorten hosted expiry.</p><pre id="result">Ready.</pre>
<script>
const result=document.querySelector('#result');const buttons=()=>document.querySelectorAll('button');
async function call(action,body={}){buttons().forEach(b=>b.disabled=true);try{const r=await fetch(location.pathname+'/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});result.textContent=JSON.stringify(await r.json(),null,2);}catch{result.textContent='Local verification unavailable';}finally{buttons().forEach(b=>b.disabled=false);}}
document.querySelector('#request').onclick=()=>call('request');document.querySelector('#verify').onsubmit=e=>{e.preventDefault();const input=e.target.elements.token;const token=input.value;input.value='';call('verify',{token});};
</script>`;
const server = createServer(async (req, res) => {
  const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'" };
  const reply = (status, data) => { res.writeHead(status, { ...headers, 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); };
  if (req.headers.host !== '127.0.0.1:3499') return reply(403, { error: 'forbidden' });
  if (req.method === 'GET' && req.url === `/${access}`) { res.writeHead(200, { ...headers, 'Content-Type': 'text/html; charset=utf-8' }); return res.end(html); }
  if (req.method !== 'POST' || req.headers.origin !== origin || ![`/${access}/request`, `/${access}/verify`].includes(req.url)) return reply(403, { error: 'forbidden' });
  if (busy) return reply(429, { error: 'busy' });
  busy = true;
  try {
    let body = ''; for await (const chunk of req) { body += chunk; if (Buffer.byteLength(body) > 1024) return reply(413, { error: 'too_large' }); }
    const parsed = JSON.parse(body);
    if (req.url.endsWith('/request')) {
      if (sends >= 4 || (sentAt && Date.now() - sentAt < 60000)) return reply(429, { error: 'local_safety_limit' });
      sends++;
      const first = await client().auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (first.error) return reply(400, record({ operation: 'request', status: first.error.status, code: first.error.code }));
      sentAt = Date.now();
      redeemed = false;
      attempts = 0;
      const repeat = await client().auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      return reply(200, record({ operation: 'request_and_immediate_resend', requested: true, repeatStatus: repeat.error?.status ?? 200, repeatCode: repeat.error?.code ?? null, throttlePassed: repeat.error?.status === 429 }));
    }
    if (typeof parsed.token !== 'string' || !/^\d{6,8}$/.test(parsed.token) || !sentAt) return reply(400, { error: 'invalid_input' });
    if (redeemed) return reply(409, { error: 'already_redeemed_request_a_fresh_code_for_expiration_test' });
    attempts++;
    const auth = client();
    const ageSeconds = Math.floor((Date.now() - sentAt) / 1000);
    const { data, error } = await auth.auth.verifyOtp({ email, token: parsed.token, type: 'email' });
    parsed.token = '';
    if (error) return reply(200, record({ operation: 'verify', ageSeconds, attempts, authenticated: false, status: error.status, code: error.code }));
    redeemed = true;
    try {
      const user = await auth.auth.getUser();
      return reply(200, record({ operation: 'verify', ageSeconds, attempts, authenticated: !!data.session && !user.error && user.data.user?.email === email, jwtLifetimeSeconds: data.session?.expires_in }));
    } finally {
      const signedOut = await auth.auth.signOut({ scope: 'local' });
      record({ operation: 'test_session_cleanup', passed: !signedOut.error });
    }
  } catch { reply(500, { error: 'probe_unavailable' }); }
  finally { busy = false; }
});
server.requestTimeout = 20000;
server.headersTimeout = 10000;
server.listen(3499, '127.0.0.1', () => console.log(`Open locally: ${origin}/${access}`));
