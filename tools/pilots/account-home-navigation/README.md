# Account home navigation, local checkpoint pilot

This narrow opt-in changes **only** the authenticated account checkpoint's
static walk collision for the fifth DKRC house. The existing seed-zero
walking terrain already blocks the four cape-house footprints and provides
their road/deck routes. The fifth house sits at (40,-128), its door at
(40,-123.09), and uses the existing hillHamletHomes dimensions. The layout
is derived from the verified checkpoint actor's world, never a peer pose,
client target, seat claim, or mutable local hill mode. Healing and other
worlds retain their existing walking contract; legacy and production
are unchanged. No new account, save schema, migration, or hosted operation.

Both existing checkpoint/batch gates and the additional independent
`ISLAND_ACCOUNT_HOME_NAVIGATION_PILOT=1` flag are necessary on the
preview-only server. Do not switch layout inside an active session: an
existing checkpoint intersecting the newly solid house fails closed without
writing or relocating its profile; require a fresh admitted lease after
verified rollout. The client prediction entry
`accountBatchRenderMotion(port,clock,world)` optionally uses identical
world-specific collision. Do not enable that option alone or from peer
data; an authenticated adapter must coordinate the same layout gate.
This patch deliberately does not wire the actual session/transport/UI.

The existing `worldHousePlan` remains the sole named ownership mapping:
DKRC [윤꾸익, 박꾸익, 서연 (NW), 범진 (NE), 태영 (hill)],
Healing [윤꾸익, 박꾸익, 경민 (NW), 진주 (NE)], Janghowon four,
Boksul two. The unused original northwest/northeast terrain obstacles in
the two-person world remain conservative (not a claim that all vacated
land became buildable). No room visit or estate mutations enabled; no
dynamic decorations, vehicles, shared farming or other world-authority
claims. Real renderer still needs integrated roster/house, terrain
decorations, matching adapter activation and multi-device verification.

## Verification

- `node --test tests/account-home-navigation.test.mjs tests/account-batched-movement.test.mjs tests/account-movement-checkpoint.test.mjs tests/meta/architecture.test.mjs`
- `node tools/pilots/account-home-navigation/check.mjs <existing-pglite-entry.js>`

The local database proof logs in two disposable actors, creates actual
lease-bound checkpoints and uses batched directional samples through
the current client prediction and real PostgreSQL CAS functions. It
walks 태영 from the DKRC plaza to the named hill door and 경민 from
Healing plaza to the NW cape door, asserts no injected positions or
premature batch, same-world fifth-house collision, unchanged other-world
checkpoint and exact unchanged assets/estates/shared world. No developer
keys, real accounts, browser provider, or actual hosted database access.
The pure tests establish all 5/4/4/2 named doors and existing plaza
agreement. Actual rendered end-to-end mobile/PC and provider integration
are **not yet proved** by this patch.
