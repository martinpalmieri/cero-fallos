// Real Auth + Data API acceptance: disposable LOCAL Supabase only; never reads .env.local.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { emptyJourney } from "../lib/mi-carnet/schema.ts";
const url = process.env.ACCOUNT_TEST_URL;
if (!url || !["localhost", "127.0.0.1"].includes(new URL(url).hostname))
  throw new Error("Disposable local Supabase required");
const key = process.env.ACCOUNT_TEST_PUBLIC_KEY,
  service = process.env.ACCOUNT_TEST_SERVICE_KEY;
if (!key || !service)
  throw new Error("Explicit local test credentials required");
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, service, options),
  anon = createClient(url, key, options),
  users = [];
const flag = await admin.from("mi_carnet_rollout").select("enabled").single();
assert.equal(flag.error, null);
try {
  for (let n = 0; n < 3; n++) {
    const email = `tracker-${randomUUID()}@example.test`,
      password = randomUUID() + randomUUID();
    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    assert.equal(created.error, null);
    const user = {
      id: created.data.user.id,
      client: createClient(url, key, options),
    };
    users.push(user);
    const login = await user.client.auth.signInWithPassword({
      email,
      password,
    });
    assert.equal(login.error, null);
    user.jwt = login.data.session.access_token;
    if (n < 2)
      assert.equal(
        (
          await admin
            .from("profiles")
            .insert({
              user_id: user.id,
              eligibility_attested_at: new Date().toISOString(),
              notice_acknowledged_at: new Date().toISOString(),
              notice_version: "test",
            })
        ).error,
        null,
      );
  }
  const [a, b, missing] = users,
    id = randomUUID(),
    mutation = randomUUID(),
    document = emptyJourney();
  const save = (client, revision, doc = document, mutationId = randomUUID()) =>
    client.rpc("save_licence_journey", {
      p_id: id,
      p_expected_revision: revision,
      p_mutation_id: mutationId,
      p_document: doc,
    });
  assert.equal(
    (
      await admin
        .from("mi_carnet_rollout")
        .update({ enabled: false })
        .eq("singleton", true)
    ).error,
    null,
  );
  assert.ok((await save(a.client, 0)).error);
  assert.equal(
    (
      await admin
        .from("mi_carnet_rollout")
        .update({ enabled: true })
        .eq("singleton", true)
    ).error,
    null,
  );
  assert.ok((await anon.from("licence_journeys").select("*")).error);
  assert.ok((await save(missing.client, 0)).error);
  assert.equal(
    (await save(a.client, 0, document, mutation)).data?.[0].revision,
    1,
  );
  assert.equal(
    (await save(a.client, 0, document, mutation)).data?.[0].revision,
    1,
  );
  assert.deepEqual(
    (await b.client.from("licence_journeys").select("*").eq("id", id)).data,
    [],
  );
  assert.ok(
    (
      await b.client
        .from("licence_journeys")
        .insert({
          id: randomUUID(),
          user_id: a.id,
          document,
          last_mutation_id: randomUUID(),
        })
    ).error,
  );
  assert.deepEqual(
    (
      await b.client
        .from("licence_journeys")
        .update({ document, revision: 2 })
        .eq("id", id)
        .select()
    ).data,
    [],
  );
  assert.ok(
    (
      await a.client
        .from("licence_journeys")
        .update({ user_id: b.id, revision: 2 })
        .eq("id", id)
    ).error,
  );
  assert.ok(
    (await b.client.from("licence_journeys").delete().eq("id", id)).error,
  );
  assert.ok(
    (await save(a.client, 1, { ...document, permit: "A" })).error,
    "real JSON Schema rejects unsupported permit",
  );
  assert.ok(
    (await save(a.client, 1, { ...document, extra: "forbidden" })).error,
    "real JSON Schema rejects unknown properties",
  );
  const results = await Promise.all([save(a.client, 1), save(a.client, 1)]);
  assert.equal(results.filter((r) => !r.error).length, 1);
  const reviewed = {
    ...document,
    expense_coverage: {
      state: "complete",
      reviewed_at: new Date().toISOString(),
    },
  };
  const review = await save(a.client, 2, reviewed);
  assert.equal(review.error, null);
  const dirty = {
    ...reviewed,
    payments: [
      {
        id: randomUUID(),
        school_period_id: null,
        date: { value: null, precision: "unknown" },
        kind: "paid",
        category: "other",
        direction: "payment",
        amount_cents: 1000,
        precision: "exact",
        purchased_minutes: null,
      },
    ],
  };
  const changed = await save(a.client, 3, dirty);
  assert.equal(changed.error, null);
  assert.equal(changed.data[0].document.expense_coverage.state, "partial");
  assert.equal(
    (
      await admin
        .from("profiles")
        .update({ deletion_requested_at: new Date().toISOString() })
        .eq("user_id", a.id)
    ).error,
    null,
  );
  assert.deepEqual(
    (await a.client.from("licence_journeys").select("*")).data,
    [],
  );
  assert.ok((await save(a.client, 4)).error);
  assert.equal((await admin.auth.admin.deleteUser(a.id)).error, null);
  const stale = createClient(url, key, {
    ...options,
    global: { headers: { Authorization: `Bearer ${a.jwt}` } },
  });
  const response = await stale.from("licence_journeys").select("*");
  assert.ok(response.error || response.data.length === 0);
  assert.deepEqual(
    (await admin.from("licence_journeys").select("*").eq("user_id", a.id)).data,
    [],
  );
  console.log(
    "PASS real local Supabase tracker: Auth, RLS, JSON Schema, idempotency, concurrency, coverage, deletion cascade.",
  );
} finally {
  for (const user of users) await admin.auth.admin.deleteUser(user.id);
  await admin
    .from("mi_carnet_rollout")
    .update({ enabled: flag.data.enabled })
    .eq("singleton", true);
}
