# Authoritative peer movement observation (local-only draft)

Not hosted, not gameplay activation, not a migration to apply. Run with existing
PGlite:

`node --experimental-strip-types tools/pilots/account-peer-snapshot/check.mjs /path/to/pglite/dist/index.js`

The actual draft PostgreSQL function uses the authenticated caller's active
nonce, canonical world and current lease; joins other current leases, enabled
accounts/memberships, current sessions and movement checkpoints by exact
nonce/generation. No raw profile, account UUID, nonce, movement command or
inventory is returned to the browser. The trusted adapter validates the caller
identity, capacity, each role/generation/revision, current time and valid
server ground. Only read-only outdoor confirmed positions are projected;
travel and invalid checkpoints are omitted. The checkpoint timestamp must be within its exact signed session lifetime. Stationary positions remain at their last confirmed coordinates while their DB lease is active. No synthetic spawn or broadcast
pose can fill a missing row. Caller is excluded from its own peer list.
Snapshot expiry is at most two seconds and never extends the lease or a
any returned peer's current lease/session deadline.

The local proof uses actual password auth, lease/session and movement
checkpoint SQL on five DKRC seats + one Healing seat. Role 0's missing-old-
profile fixture is seeded **only** in this explicitly synthetic option; the
normal fixture still blocks missing owner history. Tests prove foreign,
invalid, unstarted, expired, released and old-generation exclusion, and actual
server movement position. No real player information is read.

The `account-peers` /api/world seam is separately opt-in: preview only,
both ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT and ISLAND_ACCOUNT_CHECKPOINT_PILOT,
existing account preview security and exact verified new staging origin.
No flags are enabled, draft SQL is outside migrations. Default and production
requests are refused before importing the pilot. No RPC installed remotely.

`accountPeerReader` is a separate private reader, not an
AccountPreviewAdapter, publisher, or Phoenix fallback. It checks current
lease, monotonic generation/revision, exact public field allowlist and expiry.
It makes at most one request per second per active reader (not per animation
frame); callers stop on leave/hidden. No automatic invocation is introduced.
A hosted rate/traffic measurement and durable per-session rate limiter are
not part of this local proof. Input, inventory, animation event delivery,
Realtime ACK and actual gameplay remain separate.

**Stationary visibility:** existing batched movement stops saving a checkpoint while idle. The active exact-generation lease is the visibility proof: keep its last server-confirmed foot unchanged even when older than four seconds. Renewals extend lease visibility without any new movement write. A disconnected device can therefore remain frozen at its last position until the existing lease expires (maximum 45 seconds from its last renewal); explicit release disappears on the next snapshot. No fresh action or movement is inferred, and this position must never be used to authorize proximity. Do not use trusted topic packets or client coordinates to invent an authoritative position. Hosted SQL, provider
connectivity, five physical devices, and load/cost are all unverified.
