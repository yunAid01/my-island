# Account checkpoint observation renderer (local pilot)

This separate renderer intentionally **does not implement a provider
publication/ACK transport**. An explicit loopback adapter capability,
authenticated password ticket, current lease and verified batched move
port are required. Local movement samples use the existing server
checkpoint CAS. Peer positions are read only through the existing
authenticated `account-peers` projection and bounded reader. The
existing real 3D scene interpolates between confirmed samples, never
extrapolates a stationary peer. Expired observations hide peers; the
renderer caches observations per poll, never writes or requests state
per rendered frame. The observer requests a bounded snapshot about once
per 1.1 seconds per active visible client and renews the existing lease
every eight seconds. Idle does not emit movement writes, broadcasts,
fake acknowledgements, events or cosmetic actions.

The loopback-only protected scene server denies publish, ack, events and
legacy snapshot operations for this explicit capability. Same-world
filtering/lease expiry/generation checks remain the existing server SQL
and strict read adapter, not client payload identity. No production
configuration, private save, hosted SQL, live provider or remote branch
changes. Not full realtime multiplayer, chat, inventory, gameplay
events, world activation or a provider transport certification.

Run:
```
CHROMIUM_PATH=/path/to/headless_shell PEER_SCREENSHOT_PREFIX=/path/to/proof \
node tools/pilots/account-peer-renderer/check.mjs /path/to/pglite/dist/index.js
```
The harness opens two independently password-admitted browser contexts,
each a real WebGL scene and actual server-authoritative movement. It
checks a peer's confirmed movement and actor root, stationary idle over
four seconds without writes, same-world only including foreign numeric
seat collision, explicit release and actual actor removal, no publish
or ACK calls and unchanged saves. The visual pilot is deliberately
unwired from existing real game admission until a separate verified
activation decision.
