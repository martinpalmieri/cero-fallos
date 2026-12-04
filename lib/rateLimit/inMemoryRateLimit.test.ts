import assert from "node:assert/strict";
import { test } from "node:test";
import { createRateLimiter, getClientIp } from "./inMemoryRateLimit.ts";

test("threshold, retry-after, window reset and namespace isolation", () => {
  let now = 0;
  const check = createRateLimiter({ now: () => now });
  for (let i = 0; i < 5; i++) assert.equal(check("reports:ip", 5, 600000).allowed, true);
  assert.deepEqual(check("reports:ip", 5, 600000), { allowed: false, retryAfter: 600 });
  assert.equal(check("lookup:ip", 60, 600000).allowed, true);
  now = 600000;
  assert.equal(check("reports:ip", 5, 600000).allowed, true);
});
test("capacity rejects new keys without evicting active quotas and expires", () => {
  let now = 0;
  const check = createRateLimiter({ maxBuckets: 2, now: () => now });
  assert.equal(check("a", 1, 1000).allowed, true);
  assert.equal(check("b", 1, 1000).allowed, true);
  for (let i = 0; i < 10000; i++) assert.equal(check(`new-${i}`, 1, 1000).allowed, false);
  assert.equal(check("a", 1, 1000).allowed, false);
  now = 1001;
  assert.equal(check("c", 1, 1000).allowed, true);
});
test("only Vercel ingress IP is trusted; missing and invalid share bounded fallback", () => {
  const req = (ip: string) => new Request("https://example.test", { headers: { "x-forwarded-for": ip, "x-real-ip": "1.2.3.4" } });
  assert.equal(getClientIp(req("1.2.3.4"), false), "unknown");
  assert.equal(getClientIp(req("1.2.3.4"), true), "1.2.3.4");
  for (const ip of ["", "arbitrary", "fe80::1%eth0", "1.2.3.4, 4.3.2.1", "a".repeat(1000)]) assert.equal(getClientIp(req(ip), true), "unknown");
  assert.equal(getClientIp(req("2001:0db8:0:0:0:0:0:1"), true), "2001:db8::1");
});
