# Canonical shared hunt browser fixture (local only)

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-hunt-browser/check.mjs /path/to/pglite/dist/index.js`

Two actual password-admitted browser panels share the real account SQL hunt
ledger. They send only read, attack, redeem and stationary refresh commands.
All HP, generation, cooldown, weapon, position, fare and rewards are determined
by the existing account movement/hunt authority and PGlite CAS. The test
harness advances its own isolated clock and prepares valid field positions
using the existing bounded direction route and paid dock crossing, never
injecting a client position or using a teleport endpoint.

The panels independently poll the same world-scoped HP, show only the actor's
pending rewards, and retain identical pending command bytes on interrupted
delivery. The proof exercises shared death, replayed redemption, foreign
world isolation, no generic profile reward save, and released-token denial.
The database exists only in memory; after release it is destroyed locally.
The separate default synthetic stage cleanup remains strict and unchanged.
No production route, real account, hosted credential, or gameReady activation.

Scope: this is an economical browser command/UI slice, not full 3D combat,
production realtime transport, or a five-avatar playable world. The guide's
test clock and route automation are not accessible from any browser endpoint.
Canonical shared resource/farming and gameplay-wide integration remain
separate tasks.
