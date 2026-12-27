# Local-only farm peer event + field projection

Run with existing PGlite and Chromium:
```sh
node --experimental-strip-types tools/pilots/account-farm-peer-events/check.mjs /path/to/pglite/dist/index.js
CHROMIUM_PATH=/path/to/chromium FARM_EVENT_SCREENSHOT=/tmp/dig.png node --experimental-strip-types tools/pilots/account-farm-peer-events/browser-check.mjs /path/to/pglite/dist/index.js
```

An accepted checkpoint-backed farm intent adds generation, checkpoint
serial, accepted server time and harvested crop (or null) to the existing
atomic per-seat last receipt. No second database write; old sticky or
legacy receipts without complete provenance remain silent. A local SQL
read wrapper reuses the confirmed peer RPC and checks the current active
same-world seat/nonce/generation/checkpoint again. It projects only the
role, generation, accepted farm revision, matching checkpoint serial,
action/crop and age. No account UUID, nonce, inventory, stock, reward or
client pose is returned. The same one read projects the four public
plot shapes and revision, with validated growth phase. No separate
event polling, write, publication or ACK. Existing hosted peer API and
allowlist remain unchanged; SQL is a local draft outside migrations.

Private observer validates projection, drops expired actions and
deduplicates by role/generation/revision, never plays first baseline,
reappearance, reconnect or expired observation receipts. It enqueues a
verified event to existing 3D peer rig and displays same public field
using original shared soil/crops. Idle snapshot reads cannot repeat
motion; a subsequent moved checkpoint cannot animate old work at a
new location. Bounded latest accepted event per seat is intentionally
not a durable event queue: multiple actions between observations or
background gaps may coalesce or be missed, never fabricated.

Local real PGlite confirms accepted dig/plant, exact replay, seed debit
once, foreign/loser/new-lease silent, old checkpoint invalidated, same
public plots and zero additional projection writes. Local 390px
password-admitted WebGL observer and authenticated wire actor reach
actual common plot by real timed directions; peer shovel animation
observed once, actual dug bed appears and remains after animation,
replay and losing actor silent. No client publication/ACK. This is
one actual renderer and one wire actor, not hosted or full cross-device
gameplay; full traffic/latency and other actions remain unverified.
