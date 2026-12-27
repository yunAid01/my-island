# Historical account mailbox import (local proof)

The split-cluster import inserts normalized legacy letters and the original
raw archive atomically; no new delivery/reward and no deletion. Import
readback checks exact body, timestamp, sender/recipient UUID, world and
style. A late error rolls back every imported row.

The narrow history function derives world and caller from active nonce. It
returns at most 50 rows and only to their canonical sender or recipient;
no peer account UUIDs or whole archive returned. Existing legacy text and
stationery validation remains. Normalized history is RLS-protected and no
direct table access is granted to browser/server roles.

Run the split-transfer-check.mjs proof, which verifies closed import, then
uses only synthetic account leases to verify 1/2/1/0 visible letters on four
seats, released and new-world denial and no writes on read. No game UI,
new-letter submission, hosted schema, live access or production activation.
