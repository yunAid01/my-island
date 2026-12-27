# Canonical account shared fixed farm proof (local only)

Run from repository root with existing dependencies and local Chromium:
```sh
CHROMIUM_PATH=/path/to/chromium node --experimental-strip-types tools/pilots/account-farm-browser/check.mjs /path/to/pglite/dist/index.js
```

The local fixture has actual scrypt/password admission, signed aw1 nonce,
canonical membership and real SQL CAS. Two 390px browser contexts (DKRC
seats 1 and 4) walk to an existing windmill bed through bounded movement.
Four common beds are independently initialized, with separate 2/4/5-seat
account ledgers; no old owner/guest field or receipt is copied. Existing pure
`perform` and `reconcileFreeLedger` govern real carrot planting, watering,
growth and harvest (45 seconds, +1 stock, +20 miles). Shovel required for dig,
seed inventory for plant, equipped purchased can for watering, ripe crop
for harvest. No profile-save route grants reward. Two simultaneous harvests
yield one success; dropped winning ACK replay credits nothing more. Both
views see the shared phases, personal planted beds remain byte-equivalent
as stored JSON, and Healing has untouched common field. Browser submits only
intent/index/revision/crop. Trusted fixture clock advances growth, not a
browser parameter. Focused tests additionally check rice and 2/4/5-seat
ledger indexing with no change to legacy four-seat contract.

This is a local four-bed snapshot and one-bed command panel, not a hosted
full-game integration. Existing fixed layout is reused for the proof only:
legacy owner/guest fields may occupy the same world coordinates, so they
must be drained or moved via approved preflight before activation. Actual
farm placement, complete render/motions, free-plot expansion, and production
realtime remain unverified. Personal plots are never edited or exposed;
a future independently scoped crop-only same-world observation RPC must
not expose personal letters, assets or private profile state. No production
or hosted deployment changes and no new dependencies.
