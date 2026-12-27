# Bounded preview quota allocation (local SQL/API proof)

**Closed by default.** `quota.sql` is a draft outside the production migrations.
No hosted route or RPC allowlist, no automatic reset/refill, no price/plan
changes. The local synthetic service fixture is the only activated mode here.
The server guard accepts only a signed canonical active account/lease, calls
service-only reservation, validates exact result, rechecks same identity, and
forwards only after allocation succeeds. PostgreSQL locks a singleton allocation
row, so concurrent stateless handlers cannot overspend it. The request does not
specify cost or limits. Move operations reserve canonical maximum fanout even
for start/retry/rejection; grant reserves all potential private-channel checks;
read reserves one. Forward failure never refunds. Release remains available.
Additional profile/auth/lease/readiness traffic is not counted by these three
counters; this is a narrow admission guard, not total API usage accounting.

Read-only `island_account_quota_status_draft()` (service role only) exposes
allocation mode, freshness, aggregate used/limits and operator-observed quota
metadata with `providerLive:false` and `gameReady:false`. No secret, account
identifier, profile, or mutation/reset method. A ready window means only that
a bounded local allocation was configured; each individual operation may still
be exhausted. A verified-preview allocation requires a manually checked
provider observation at most 15 minutes old, its actual reset deadline, a
minimum 100,000-message unallocated margin, a bounded window and at most
5,000 allocated messages. Unknown/stale/insufficient/expired observations
fail closed. Never derive authorization from the stale 2026-12-27 dashboard
observation (1,165,853 / 2M used, 834,147 remaining); reconfirm live usage.
This is deliberately conservative synthetic-test policy, not a guarantee
that another project or a modified client cannot spend the rest of the
organization quota.

## Local proof

`node --experimental-strip-types tools/pilots/account-quota/check.mjs /path/to/pglite/dist/index.js`

Real password admission, protected HTTP entry and file-backed PGlite:
closed/missing/stale/low/expired allocation, wrong world/seat/generation and
revoked lease denied; two worlds share the same atomic quota. Actual signed
movement hint accepted once, exact replay charged conservatively but no second
hint/write, later requests denied before handler; 8 concurrent reads allow
exactly 4. Final aggregate counts read4, grant2, move4, reserved19 messages,
9 authorization checks; 3 actual checkpoint writes (2 starts+1 move).
Reopen the same local DB directory and verify counters unchanged; service-only
diagnostic is inert. No hosted usage, provider billing or real profile data.
`node --test tools/pilots/account-quota/guard.test.mjs` checks env gates,
malformed reservation, changed actor and reserve-before-forward failure.

## Provider proof and remaining blocker

1. User signs in to the already-created **my-island-preview** Supabase project
   (ref mlmbhuvndgqysjeqlehm) and Vercel if the session has expired. Confirm
   existing Free/Hobby, organization realtime usage + reset, no paid upgrade.
   Verify exact project identity, cache/private-only channel setting, scope
   and empty/synthetic-only staging. Do not touch production.
2. Provider-compatible JWT signing configuration and independent P-256 hint
   signer remain server-only; use protected scope-specific secret entry, never
   post values in chat or embed private signing material in the browser.
   Protected public key and actual staging publishable key are the only
   browser-safe inputs. Verify JWT compatibility, actual hosted private
   subscription and revocation/quarantine on bounded disposable fixtures.
3. Install reviewed, exact cluster-bound quota/checkpoint/peer drafts only on
   staging after user approves the exact change, and expose narrowly validated
   RPCs only to the trusted preview backend. No production or public activation.
   Verify actual provider meter at start/end, fail-closed window and hard
   allocation, no uncontrolled test traffic; close gates and clean fixtures.
4. **Do not give clients direct broadcast write permission for an enforceable
   cost cap.** A browser with its own provider JWT can replay/forge raw frames
   and incur provider message counts even if peers reject them. A future
   server-mediated publisher (private REST broadcast or DB mechanism, read-only
   client grant) must reserve budget before provider forwarding. Verify actual
   provider authorization cache, bounded reconnect, and quota/rate abuse
   controls, then recheck exact CI/preview before any production decision.
   Never set PROVIDER_PROVEN from this local simulation or declare zero cost.

The SQL singleton write/RPC for every permitted request is reasonable for a
brief bounded smoke, not an efficiency proof for an always-on world. Using
the prior ideal 9-seat hint model, reservations could add ~4,311 writes/h idle,
14,211/h mixed or 36,711/h continuous movement, plus regular domain operations.
Distributed per-lease preallocation and actual provider billing/traffic
measurement are prerequisites before any longer-lived rollout.
