// Explicitly invoked, bounded read-only requests to a deliberately nonexistent path.
// Does not call OTP endpoints, create records, use credentials or deploy anything.
import assert from 'node:assert/strict';
if (!process.argv.includes('--run')) throw new Error('Use --run only after the prepared WAF rule is saved');
const origins = ['https://www.cerofallos.es', 'https://cerofallos.es'];
const counts = {};
let limited = false;
for (let i = 0; i < 61; i++) {
  const origin = origins[i % origins.length];
  const response = await fetch(`${origin}/api/account/__rate-limit-check`, {
    redirect: 'manual', signal: AbortSignal.timeout(10000),
    // Distinct spoofed headers must not produce separate platform counting keys.
    headers: { 'x-forwarded-for': `192.0.2.${i + 1}` },
  });
  counts[response.status] = (counts[response.status] ?? 0) + 1;
  await response.body?.cancel();
  if (response.status === 429) limited = true;
  else assert.ok([404, 307, 308].includes(response.status), `Unexpected check status ${response.status}`);
}
assert.ok(limited, 'WAF must return 429 by the configured request threshold');
for (const origin of origins) {
  const response = await fetch(`${origin}/api/account/__rate-limit-check`, { redirect: 'manual', signal: AbortSignal.timeout(10000) });
  await response.body?.cancel();
  assert.equal(response.status, 429, 'Both project hostnames enforce the same exhausted quota');
}
const study = await fetch('https://www.cerofallos.es/test', { signal: AbortSignal.timeout(15000) });
await study.body?.cancel();
assert.equal(study.status, 200, 'Anonymous study remains accessible');
console.log(JSON.stringify({ operation: 'hosted_waf', passed: true, requests: 63, statuses: counts, anonymousStudy: 200 }));
