# Local real-password → private preview entry

Synthetic-only proof, not a hosted feature. Run from repository root with the
existing PGlite and Chromium installations:

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-private-entry/check.mjs /path/to/pglite/dist/index.js`

A loopback-only HTTP fixture creates a fresh local PostgreSQL instance, applies
the account schema and exact generated synthetic stage fixture (only local
cluster fingerprint substituted), then uses the real scrypt password verifier,
rate-limit RPC, account admission, signed aw1 token and active session/lease
read/commit procedures. No external RPC, production assets or credentials are
fetched. The public form requests a separate private module only by POST with
an authenticated bearer token; the protected module is never served by the
ordinary static route or legacy /api/game.

The gate checks the exact DB-backed account UUID, world and seat against the
signed member, then validates/loads the account profile and renews the live
lease before serving code with private/no-store and nosniff. Released or forged
tokens, nonmembers, duplicate active seats, and a missing legacy owner profile
are denied. It deliberately omits one synthetic owner wallet, then rejects
that account instead of fabricating or importing history.

A real Chromium 390px browser signs in with a synthetic username/password as
DKRC seat 4, loads the existing private Three.js preview scene, confirms fifth
seat and releases the SQL lease on exit. No credentials/token are persisted or
legacy main bundle served. Status says read-only 1/5. **Single-actor visual
admission, not shared play:** local transport has no peer delivery; separate
five-browser wire harness exercises server-confirmed movement and propagation.

## Remaining blockers

- Normal public login still releases its preview lease; existing production
  /api/game and src/main.ts remain legacy-only with paired role/DOM/save APIs.
  This proof adds no hosted route and never enables gameReady.
- Gate identity is UUID + world + canonical seat + active signed nonce, never
  seat modulo two. The existing validated profile adapter still uses a 0/1
  compatibility payload shape internally; storage keys remain canonical.
  A native five-seat profile shape and legacy owner migration require explicit
  refactoring, not using seat % 2 as identity.
- Before five-person gameplay, port real main-scene interactions, rendering,
  durable domain commands, private mail/receipts and shared resource/hunt
  synchronization to the canonical authenticated entry. Require real protected
  provider and full multiplayer tests plus validated source save migration.

## World-scoped cosmetic profile client proof

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-private-entry/profile-check.mjs /path/to/pglite/dist/index.js`

Separate opt-in **local fixture** profile mode, not the default read-only entry
and never a hosted setting. The canonical client retains only the validated
aw1 ticket, confirmed server revision and pending CAS bytes in memory. It
checks the reply's world, does not interpret the legacy payload role as
identity, retries the identical request after uncertain delivery, and neither
merges conflicts nor initializes an absent legacy record. Caller explicitly
reloads after a conflict. Expiry, denial, malformed replies and close clear
memory. There is no storage or legacy token fallback.

The local wrapper uses actual account profile HTTP/store and PGlite CAS;
a stricter synthetic-only policy allows only already-owned outfit selection
and the bounded current-world resident wardrobe choice. It rejects reward or
new-item edits even if structurally valid. The existing player wardrobe
renderer applies the confirmed global outfit via cached appearance; the local
resident wardrobe choice is exposed as a saved test control, not a fully
ported NPC wardrobe UI.

Real 390px browser: select existing outfit + world-local choice, drop the
first successful HTTP acknowledgement, retry exact bytes, logout/relogin to
a different world and back. The global outfit follows the account; each
world's choice remains separate. Fifth-seat profile HTTP access, forbidden
cross-world identity/body, unowned item and reward edits, and released-token
denial are tested. No purchase, general reward authority, production changes,
or full multiplayer game activation. Default original read-only proof remains
available without this fixture mode.
