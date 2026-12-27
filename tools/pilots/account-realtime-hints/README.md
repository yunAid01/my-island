# Privacy-first realtime invalidation, isolated local fixture

The server signs the committed movement revision, issue time and 2s expiry
against the authenticated world/seat/generation context. The broadcast payload
contains only version, serial and timestamps plus signature. No coordinates,
account/role fields, nonce, player name, action, inventory or profile are present.
The existing private topic manifest supplies the scope for signature validation.
A received hint cannot create or move a peer. It schedules the existing
authoritative active-account/lease-checked snapshot read, coalesced at a
1s minimum interval. Denial/failure clears the observation and stops reads;
a new admitted session must recover. No idle per-frame reads/writes, no
publish/ACK claims. Valid read expiry remains 2s; do not treat previously
confirmed visual positions as current authority or use them for actions.

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-realtime-hints/check.mjs /path/to/pglite/dist/index.js`

Three actual password browser contexts, real loopback WebSocket frames and
actual local SQL grant and movement/peer snapshot proof. Same-world observer
gets exactly one new active scoped read and actual matching motion coordinates;
foreign browser receives neither hint nor new read. Replay has no new read;
idle no new movement write/read/broadcast. Test deliberately simulates delivery
to a revoked viewer's *cached* channel (one real socket frame, not actual
Supabase cache behavior): opaque signed hint contains no position/identity
fields and the active read refuses, clearing observation. This is not instant
provider revocation; prior topic metadata/movement cadence may remain visible
for original JWT lifetime. No sensitive game data is broadcast. No hosted
writes, provider credential, API enablement or production changes.

`node --test tools/pilots/account-realtime-hints/schedule.test.mjs`
checks burst coalescing, floor, no idle polling and failure closure.
`node tools/pilots/account-realtime-hints/budget.mjs` estimates nine active
unique accounts in 5+2+2 occupancy, 3s batches, baseline per ideal 15s grant:

| Scenario | Polling peer reads/h | Hint peer reads/h (upper bound) | Provider messages/h |
| --- | ---: | ---: | ---: |
| idle | 29,455 | 2,160 | 0 |
| 25% moving | 29,455 | 9,360 | 9,900 |
| all moving | 29,455 | 23,760 | 39,600 |

Ideal grant cadence and baseline frequency not wired to the renderer. Lossy
hints require a baseline on reconnect and periodic trusted grant refresh;
missed hints may leave a stale visual gap up to the next baseline. A stale
visual freeze could preserve readability, but no authoritative pose/action
survives expiry; actual renderer interpolation/reconnect behavior untested.
Provider limits (2M monthly, 200 peak) and cached RLS are documented by
Supabase; actual organization remaining free allowance unavailable. At max
movement, whole allowance lasts only ~50.5 hours/month before other traffic.
Stable in-band refresh still has estimated 7,887 authorization updates/h.
Do not activate hosted transport until actual provider private JWT/channel
compatibility, restrictive public-channel setting, real usage budget and
reconnect/recovery tests pass. Do not claim zero cost for uncontrolled clients.
