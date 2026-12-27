# Canonical account resident presence (local proof)

The local-only SQL wrapper reads active leases in the caller's world using
its own active nonce. It exposes only currently active seat/generation pairs,
capacity and a freshness deadline (at most 20 seconds); caller UUID is
checked in the trusted adapter and not returned to the browser. No peer UUID,
member name, password, profile or save payload. Service role only.

The private rendering adapter maps canonical seats to existing resident
presentation keys (not account ownership). This preserves the stable home
layout: DKRC fifth physical house is admission role 2, and role 4 is upper-left.
Offline member NPCs can appear only after a valid trusted roster snapshot;
expired or malformed snapshots clear the understudies. A client pose is not
a trusted presence source. The world selector receives no roster.

`node --experimental-strip-types tools/pilots/account-roster/check.mjs /path/to/pglite/dist/index.js`

Actual local password admission: two same-world accounts and one foreign,
leave/rejoin generation, same-world only, forged and released nonce rejection,
expiry, existing physical home mapping and no raw identity exposure. The test
uses real PostgreSQL/WASM functions and synthetic identities.

This does not connect the operational game or hosted realtime provider.
For future provider integration, refresh at admission/lease renewal and
verified join/leave events; avoid polling each frame. Native latency and
actual world presence/traffic remain unverified.

## Account preview scene integration

The optional private adapter roster snapshot is authenticated independently of
pose traffic; it refreshes only once per six seconds (initially after lease
renewal), validates against the current lease, and expires closed. A visible
peer pose may suppress an understudy to avoid overlap but never authorizes an
understudy. DKRC running group is permitted only while none of the three named
members is active; visible peer seats also suppress the group immediately.
Named physical cottage visuals use the established lot coordinates, not seat
numbers; the existing first two cottages remain and receive matching signage.
Healing uses its own two upper lots; other worlds have no DKRC group.

`CHROMIUM_PATH=/path/to/chromium node --experimental-strip-types tools/pilots/account-roster/browser-check.mjs /path/to/pglite/dist/index.js`

Actual local password/SQL entry, private browser scene and roster projection:
role 4 login suppresses Seoyeon's understudy and the DKRC group, logout restores
both; Healing renders its own approved roster and lots. Render regression also
forces a group running phase and asserts the flag disappears when a runner is
represented by a peer. The read-only account scene is still confined to the
plaza; this does not prove navigation to distant hill houses, actual home
interiors, real peer transport, or hosted admission. Existing legacy scene and
production account gates are unchanged.
