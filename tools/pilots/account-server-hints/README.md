# Server-mediated private hint transport (closed staging draft)

Browser v2 subscriptions are read-only: the new restrictive SQL policy
forbids any client INSERT into the reserved topic namespace (even its own).
The trusted backend reserves the durable quota and a one-use movement ticket
before authoritative movement. Only a new accepted CAS may claim the current
lease/nonce/generation/sequence/checkpoint revision and active private topic.
A ticket can be claimed once and expires quickly; an overlapping reservation
may safely lose an invalidation, never duplicate one. No browser topic/cost/
position is accepted. Movement response strips both signed hint and proof.
The browser renderer's explicit serverMediated capability sets readOnly mode;
it never calls a provider publish API. The original CAS ACK stays independent
from optional transport delivery.

The sender uses the documented single-message private
[Broadcast REST endpoint](https://supabase.com/docs/guides/realtime/broadcast),
with explicit private=true, no persist/replay, exact validated topic and
only the opaque signed version/revision/timestamps envelope, staging server
apikey only, 900ms request timeout, no retries. Provider response failure or
ambiguous delivery never fails an already committed move. A subsequent active
snapshot baseline recovers state. Revocation or expiration before claim stops
publication. Provider cache can still expose the prior topic's timing metadata
until the short JWT expires, not coordinates or profile data.

Quota+peer snapshot now uses one actual SQL RPC: reservation commits before
projection, projection failure returns null without refunding the reservation.
The existing peer scope/geometry/lease validator checks the result. This
removes the extra quota RPC per peer read but still adds a row write per
reservation. Move ticket/claim add bounded operations, not a long-term
load reduction. There is no actual hosted route, RPC allowlist or activation.

## Local proof

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-server-hints/check.mjs /path/to/pglite/dist/index.js`

Three real password browser contexts + actual local PostgreSQL grant, movement,
quota, snapshot and restrictive sender policy predicate, real loopback sockets
and deliberately mocked REST transport. Same-world hint triggers one active
read; foreign receives no hint/read. A modified browser's raw broadcast is
denied. Exact replay and duplicate ticket no new send; provider 503 no retry
or false move failure; baseline catches up; delayed and revoked claim denied.
Hard cap prevents next move before forwarding. Schema and app/API flags start
closed. No actual Supabase or Vercel call, billing or live readiness claimed.
`node --test --experimental-strip-types tools/pilots/account-server-hints/runtime.test.mjs`
checks disabled/production/wrong-origin/no-provider-proof and combined RPC gate.

## Zero-spend actual staging smoke checklist (not executed)

1. User re-signs in to Supabase and Vercel if expired; verify **my-island-preview**
   ref mlmbhuvndgqysjeqlehm, Free/Hobby, exact preview deployment, organization
   realtime current usage/reset and at least 100,000 free unallocated message
   margin. Dec27 historical remaining 834,147 is stale, never approval.
2. Verify actual provider private-only setting, current Realtime patched version,
   supported JWT signing configuration and REST private endpoint behavior.
   Have the independent staging publisher secret and P-256 signer stored by
   protected backend-only entry (never in chat); only public publishable key/JWK
   in the protected browser capability. The existing preview keys are not
   automatically compatible with the provider JWT signer.
3. Exact cluster-bound reviewed draft installation in isolated staging only,
   after approval: legacy staging bootstrap already installed; checkpoint,
   peer projection, quota and server-mediated SQL prerequisites checked and
   empty-disabled/synthetic-only. No public route or production changes.
4. Independent operator-only bounded test before claiming PROVIDER_PROVEN:
   3 synthetic accounts (two same world, one foreign), <=10 minutes, <=6 grants,
   <=10 snapshot reads, <=8 movement reservations and <=40 provider message
   allocations, one raw denial test, no automated retry/load. Capture actual
   provider private read/subscription, read-only write denial, signed hint
   delivery, same/foreign world, revoke, expiry, lost send baseline, quota denial.
   Verify provider usage before/after; metrics may be delayed. Close gates,
   release leases, clean only exact synthetic data. Stop at any unexpected
   provider response or allowance change. No real gameplay/data in this test.
5. Only after actual provider proof, separately review exact gated preview API
   composition and deploy with user approval. ISLAND_ACCOUNT_QUOTA_PILOT,
   ISLAND_ACCOUNT_SERVER_HINT_PILOT, actual provider verification gates,
   stage-only protected secrets/config and restrictive policies remain off
   otherwise. ProviderProven and gameReady are never inferred from this local
   test. Direct client publisher remains disabled. Production cutover remains
   independent and must preserve legacy saves and pass exact release gates.

The global budget reserves maximum fanout of each genuine movement and checks
before forwarding, but cannot claim a complete organization quota meter or
protect unrelated provider channels. Provider-side cached RLS, JWT/REST
compatibility and real costs remain unverified.

### Actual renderer followup limitation

Separate two-WebGL-context local experiments with this server-mediated mode
did not complete the full acceptance check. One confirmed a 12.6m endpoint
through baseline but showed a snap rather than intermediate interpolation
and did not observe the hint before baseline; a controlled smaller rerun
stalled establishing the second peer's fresh local observation under software
rendering. Neither is a pass. Keep the already verified standalone protocol
and earlier client-side hint renderer proofs distinct; do not advertise the
new mediated renderer as fully verified or ready for production.
