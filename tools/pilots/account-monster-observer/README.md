# Canonical shared one-monster WebGL observation (local, protected)

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-monster-observer/check.mjs /path/to/pglite/dist/index.js`

This is an isolated authenticated browser preview, not production gameplay.
Two password-admitted synthetic actors share the existing canonical account
hunt ledger and durable movement checkpoint SQL. The bounded fixture guide
uses direction-only movement, actual paid dock crossing and the existing
checkpoint CAS; the synthetic test clock is not accessible to browsers.
A hit requires the exact actor's current checkpoint and saved equipment;
the browser never submits damage, HP, reward, coordinates or a target position.

The existing local hunt read/attack response carries one extra **public**
projection of the original lava golem's server-computed position, HP,
maximum, monster generation, death deadline and world revision, plus the
caller's lease scope. No other actor IDs, contributors, inventories or
private profile are projected. The client's own prior reward flow remains
unchanged. No extra RPC, polling loop, SQL schema change or frame write:
the existing 900ms hunt poll refreshes the observer (draws capped at 25Hz).
A read-only observer may look at its world's selected field from home; this
does not permit attacks there.

The preview uses the real game lava terrain, stylized monster body,
animation, existing health sprite, and accepted-hit reaction. It displays a
server-confirmed hit on the other browser, hides the monster when HP reaches
zero, and restores only after a newer server-projected respawn generation.
Stale/invalid observation hides the model; it never invents HP or local
respawn. An existing retired generation cannot attack the new monster.

Actual browser proof: two authenticated role 1/4 leases, ten shared HP to
zero, other browser's visible health/hit reaction, exact hit replay without
more damage, death hidden in both, server-clock respawn visible in both,
old-generation attack denied, exact dropped-redemption-ACK replay with one
reward per contributor, foreign Healing encounter unchanged, no raw profile
write endpoint, released-token denial and no page errors. Local screenshot
files under .local-only/account-monster-observer.

This is one representative monster in an actual 3D observation panel, not
the main expedition controller, full remote avatar strike animation,
all-monster rendering, production provider transport, actual physical
devices, hosting or deployment. All existing gates remain closed.
