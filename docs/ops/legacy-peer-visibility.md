# Legacy four-seat visibility check (local, not deployment)

The four-seat legacy lobby transports motion/chat and filters save-only keys. The 0/1 and 2/3 private pairs still own distinct fixed garden/profile storage. Existing room keys are role-pair aware and room occupants, mining, outfits and snack motion have focused tests; indoor bed relining, chair and appliance activity are not represented by the current indoor pose. `roommates.floorPoint` intentionally relocates blocked remote actors to a clear local floor and clamps height, so these activities must not be described as synchronized. Cross-pair durable room design grants remain preview-only. Boat-park interior motion also needs a distinct vessel/location protocol before shared at-sea play.

## Confirmed personal free-plot visibility

The earlier projection only refreshed all peers for the common-farm preview and could fetch before the actor's profile save returned. This change publishes a short `farm-visible` lobby hint **only when previously admitted personal free-plot projection exists and a clean profile has reached an acknowledged changed projection**. The opaque stamp has no crop, inventory, coordinates, profile revision or private fixed-garden fields. Existing pose wire format stays unchanged for mixed versions. Known current session and monotonic hint serial checks discard stale messages. A hint only wakes the existing authenticated, throttled read; it cannot write or grant ownership. Missed packets still use the existing 20s polling fallback. No paid API or database migration/flag change is included.

Local proof: actual legacy `/api/profile` and `/api/personal-farm` handlers with synthetic owner/guest tokens and a SQLite archive RPC test double, four actual client controllers and in-memory socket peers (not four physical devices or hosted realtime). A guest's watering motion starts before save ACK; another read still sees old data. A confirmed save enables the hint; all three other observers read the new canonical field within the read throttle. Other actors' saved rows unchanged. Replay, reconnect, unassociated-world socket, wrong-world token, private metadata and unrelated save behavior tested. Existing chat and pose tests are retained.

## Authority gaps (not solved by the new hint)

- Personal free plots are still independently owned. Same-coordinate legacy crops intentionally remain preserved and may show the viewer's own version. Fixed four plots are still pair-separated; preview-only common free/fixed farm ledgers are separate.
- Trees/forage and hunt HP/death/rewards remain local unless their independent preview ledgers are admitted. A chop/sword animation is **not** proof of one shared result or award.
- Existing world admission and room-design pilots remain gated. Fifth-seat role, durable auth, database migration, new separate worlds and actual reconnect acceptance need their own deployment gates. No hosted account or data tested here.
