# Stateless account movement checkpoint (local proof)

The existing sticky-process movement authority remains unchanged and is not
safe to deploy on arbitrarily routed serverless invocations. This opt-in
alternative proves a different contract against local PGlite:

- One private RLS checkpoint row per account, bound to active nonce, canonical
  world/seat/generation. No old lease position persists into new admission.
- Server receives one direction and sequence per **one-second** batch. Time is
  computed by trusted server, capped at one second even after a long idle.
  Existing ground/walk collision routine executes 250ms substeps. The database
  CAS serializes competing instances; same latest command can replay without
  another movement or payment; divergent stale sequences are rejected.
- Small row only, no world/global profile write or receipt on walking. Discrete
  board atomically CASes checkpoint and existing authoritative fare, landing
  derived from server time plus existing travel duration. Private estates never
  written. The SQL action wrapper fences a spatial reward against the *exact*
  checkpoint revision used for proximity. A fresh position alone is insufficient:
  every spatial adapter must adopt this wrapper before deployment.
- SQL lives outside auto migrations; only local fixture RPC allowlist sees it.
  No production/staging routes, remote keys, provider network or paid services.
  Service-only privilege metadata verified; no anon/authenticated table access.

## Evidence and reproduction

```sh
node --experimental-strip-types --test tests/account-movement-checkpoint.test.mjs
node --experimental-strip-types tools/pilots/account-movement-checkpoint/check.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types tools/pilots/account-movement-checkpoint/spatial-check.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types tools/pilots/account-movement-checkpoint/domain-check.mjs /path/to/pglite/dist/index.js
```

Local synthetic proof constructs a fresh JS authority per request, with real
password admission/nonce and SQL (single PGlite DB, not actual multiple hosted
instances). Divergent same-sequence race, exact replay, one paid crossing, region
landing, new lease reset, foreign world independence and stale proximity fence
passed. Separate proof calls the actual account farm adapter: dig from plaza
fails, concurrent movement between valid approach and write rejects the CAS then
re-evaluates proximity; only fresh valid approach succeeds. Unit tests cover
bounded idle time, sea and wall collision, malformed input and disabled gate.

Measured on one local run: 87 checkpoint RPCs, 32 successful checkpoint writes
(including starts and board), one fare receipt. 14,549 B request and 19,326 B
response JSON in total, ~389 B/RPC average; excludes HTTP/TLS headers, general
profile reads/boarding calls, realtime, and other gameplay. This is not a hosted
load test. Typical active motion is two small RPCs per one-second command; no
poll needed during inactivity (explicit read on handoff; refresh proximity only
before work). At 9 simultaneously active accounts, 1 hour continuous movement
would mean ~32,400 HTTP commands / ~64,800 DB RPCs / ~25.2 MB JSON both directions.
Thirty such hours reach ~972,000 HTTP movement commands alone. A hypothetical
20 Hz persisted-input design would use 20x as many writes; this 1 Hz proof
reduces that by 95%, **but** current sticky authority writes zero walking rows
and so this is not a measured saving versus it. Continuous motion at this usage
could approach the existing Hobby allowance; do not activate based on estimates.

Remaining: actual client interpolation/coalescing (one-second directional
batches may feel laggy), review server/DB clock skew and deploy-latency tracing,
reliable interrupted travel semantics on a new lease (current policy returns
home and preserves paid fare, no automatic refund), map dynamic collision,
real multi-instance provider tests and free-tier usage budget/cap enforcement.
The three account hunt/resource/farm adapters now share an explicit
checkpoint commit fence when the checkpoint pilot is enabled. Separate
PGlite proofs cover actual hunt and resource transactions with independently
constructed movement authorities plus exact replay, and farm stale-position
contention. Existing browser pilots still use sticky authority; no hosted
RPC allowlist, game bindings, deployment or schema change. Do not set
gameReady or activate hosted schema.
