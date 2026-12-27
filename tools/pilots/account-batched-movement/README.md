# Three-second account movement batching (local-only alternative)

Enable **both** local checkpoint and batch pilot flags. Existing one-second
checkpoint commands remain unchanged. The new command contains sequence and
1–12 signed analogue direction pairs (fixed 250ms slots defined on server).
The server checks elapsed time since confirmed checkpoint, caps batch to three
seconds, drops surplus idle time and performs the existing collision check
for every slot. No client coordinate or elapsed field. Current checkpoint
nonce/generation, row CAS, exact replay, and spatial action fencing are retained.
No hosted RPC/schema/entry or production gate changes.

The standalone client coalesces moving samples, flushes at 12 samples, on stop,
or explicitly before a spatial action. No timer sends idle movement: a deliberate
action may refresh with one stationary slot. While a request is unresolved,
visual input pauses, and the client cannot expose a confirmed authority until
exact ACK succeeds. The local predicted foot contains no checkpoint revision
or sequence; prediction is for display only and must never authorize action
or be published as authoritative position. It accepts a caller prediction
function, so the render integration must interpolate across local samples and
reconcile on confirmation. Caller owns sample cadence and bounded retry/backoff;
no automatic network retry storm.

## Test/measurement

```sh
node --experimental-strip-types --test tests/account-batched-movement.test.mjs tests/account-movement-checkpoint.test.mjs
node --experimental-strip-types tools/pilots/account-batched-movement/check.mjs /path/to/pglite/dist/index.js
node --experimental-strip-types tools/pilots/account-batched-movement/benchmark.mjs /path/to/pglite/dist/index.js
```

Real local PGlite tests use newly constructed authority for each command,
nonce-bound actual password admission, concurrent differing commands at same
sequence, lost ACK retry, canonical world collision path/turns, and actual
account farm domain CAS: concurrent motion fences stale dig before retry,
fresh reapproach succeeds. Ten seconds idle sends zero RPC. This is a direct
client/authority test, not a production browser/network/latency test.

Representative benchmark: 55 seconds (40 moving, 15 stopped), turns every
1.5 seconds on local synthetic clock. The 1-second baseline consumes one
direction each second; batch preserves all four samples per second. It compares
load, not identical trajectory. Both exercise real PGlite, fresh JS instances,
same existing checkpoint SQL and exclude initial reads/startup.
| Metric | 1s | 3s coalescer | Reduction |
|---|---:|---:|---:|
| Movement commands | 40 | 15 | 62.5% |
| Checkpoint RPC calls | 80 | 30 | 62.5% |
| Narrow checkpoint writes | 40 | 15 | 62.5% |
| JSON request+response bytes | 30,095 | 12,510 | 58.4% |

Nine simultaneous continuously moving accounts for one hour would use ~10,800
movement commands (ideal uninterrupted three-second cadence) vs ~32,400
with one-second cadence. Thirty such hours ~324k vs ~972k commands. Stop/action
flushes, retries and all other API traffic raise totals. No hosted load,
headers/TLS, runtime/request-duration or actual device responsiveness measured.
This is not approval to activate within free-tier limits. Long prediction
may visibly correct after server reply; pause during in-flight/lost ACK may be
noticeable. Before real play, connect renderer and presence to confirmed foot,
test feel/latency on mobile and desktop and hard budget; no moving prediction
through dynamic objects or action before durable confirmation. Keep current
hosted gameplay disabled.
