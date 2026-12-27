# Legacy history migration and writer fence: local proof only

Not a production migration, source export tool, credentials workflow, or
hosted SQL file. **Do not apply fence.sql to a hosted database.** No real
archive or backup was read. Run this proof from the repository root with an
already available PGlite installation (no dependencies added):

`node --experimental-strip-types tools/pilots/account-admission/legacy-cutover/check.mjs /path/to/pglite/dist/index.js`

The command creates an isolated temporary WASM PostgreSQL database, applies
the eight unchanged legacy migrations and canonical account schema, inserts
two synthetic physical archives (four logical players), and deletes its own
temporary test directory on exit. The original role 0/1/2/3 ownership mapping
is explicitly confirmed and matched against the canonical 장호원 membership.
Account UUID, not seat alias or lot geometry, owns the progress/estate.

## Transaction proved

- Existing dry-run pins both raw physical JSON/revision digests and all four
  logical revisions/digests. The operator's mapping must identify four
  distinct confirmed empty targets. Missing records, mismatched membership,
  mismatched digest/revision and nonempty targets fail closed.
- Table locks first, then gate row lock: old writers finish before the source
  is re-read, or must meet the committed fence on their next write. A trigger
  watches old production profile, garden, alternative-world and shared farm
  tables. Scope-specific SHARE gate locks prevent ignoring an updated fence
  on existing snapshots; local tests exercise old RPC rejection and unrelated
  preview RPC success. Actual two-connection hosted contention is **not**
  tested by PGlite. No active keys are removed.
- All accounts/memberships/worlds disabled, sessions/leases/grants/receipts
  empty, realtime false, shared world initial state. Four validated
  partitions preserve the logical revisions and reconstruct the exact old
  profile. Shared accounts use one global asset record; old physical estate
  is only in 장호원, and a new world's estate starts empty. No double credit.
- A single transaction inserts four asset/estate pairs, records the migration
  receipt and activates the **old writer fence only**. Failure at the third
  estate insert rolls back both prior inserts and fence; old writes are still
  accepted. Successful run preserves exact old physical row bytes/revisions/
  timestamps. Same plan replay after reopening checks stored data and writes
  nothing. All account and realtime gates remain off.

## Explicit blockers, not silently dropped data

Raw archive mail/letter styles, private posts, card rooms, gift sidecars,
embedded common garden state/receipts and separate shared garden/farm/
alternative-world records each halt the complete transaction. Unknown raw
archive fields also halt it; malformed/unrecognized saved profile fields
cannot be reset to defaults. This is deliberately conservative even for
empty optional private post/sidecar fields. Per-profile valid fish, balances,
inventory, crops and cumulative receipts round-trip exactly. Old rows and
all sidecars remain immutable after a successful supported import; no mail
or common-farm migration is claimed.

The actual source and verified new staging project are **different database
clusters**. A local same-database atomic transaction is not a cross-cluster
atomic migration. A future independently approved cutover must establish a
durable, verified source-only writer fence, obtain an exact encrypted and
pinned four-owner export including private/shared sidecars under that fence,
validate a destination import transaction while all gates remain closed,
and prove backup/rollback and source-versus-target readback. Until sidecars
are transactionally handled and that sequence is tested, activation is
blocked. Never dual-write old and new economies. On failure after source
fencing, do not automatically unfence or enable a target: establish source
immutability and target rollback first.

## Private sidecar archive proof (separate, still non-activating)

`node --experimental-strip-types tools/pilots/account-admission/legacy-cutover/sidecar-check.mjs /path/to/pglite/dist/index.js`

This independent synthetic-only proof adds **no public endpoint, hosted migration,
or operational migration toggle**. The existing cutover continues to reject
sidecars rather than silently discard them. The private archival transaction
locks legacy source/target tables, rereads the pinned source snapshot, validates
the account membership and closed/empty destination, then stores a complete
private copy and a separate integrity receipt atomically. No source row is
changed and no actual asset/estate or mail delivery is credited.

- Exact physical profile JSON (including archived compressed bytes, revisions
  and saved timestamps), the separate owner garden row, and a derived plan
  preserve private/village mail, active card state including hidden hands,
  gift parcel/sequence records and both independent garden ledgers with each
  actor's paid and settled counts. Raw bytes preserve even orphaned historical
  style metadata which the legacy reader intentionally normalizes.
- Receipt pins the raw source, explicit four-person mapping and plan; an
  independently recomputed readback returns only digests and counts, not raw
  letters, cards, account IDs, or inventory. The proof rejects stale pins,
  wrong membership, enabled/nonempty targets and independent unarchived
  alternative-world/farm rows. Row-level security and explicit revocation deny
  anon, authenticated and service-role archive access.
- Injected receipt insertion failure rolls back the raw archive too. Replay
  after reopening checks the exact committed snapshot and returns existing
  receipt without duplication; altered source or stored plan is rejected
  instead of repaired. Existing gates stay closed.

This is archival preservation, **not operational conversion**. The same local
PGlite database does not demonstrate cross-cluster durability or contention.
The proof has no source writer fence after archiving, does not create usable
mail/gift/card or shared farming APIs, and never pays outstanding receipts.
Real transfer requires owner-approved source fencing, an encrypted export
and destination readback, private account APIs, and a once-only reconciliation
transaction. Do not use these proof scripts with real records.

## Independent local cluster transfer (not a live cutover)

`node --experimental-strip-types tools/pilots/account-admission/legacy-cutover/split-transfer-check.mjs /path/to/pglite/dist/index.js`

Two separate local PGlite databases with different cluster fingerprints:
source has legacy migrations and synthetic old physical profiles + garden;
destination has canonical disabled roster and private archive. Export pins
the exact source snapshot and approved mapping, locks original writer tables,
commits the source-only fence, and encrypts the transfer in memory with
AES-256-GCM authenticated against both fingerprints. An interrupted
destination cannot automatically reopen legacy writes. No raw plaintext
export file or key is retained.

Destination validates the encrypted transfer, source fence pin, canonical
membership and closed gates. One local transaction imports the four
personal/estate partitions and exact private sidecar archive with separately
bound source/destination receipt. Any failed insertion rolls all destination
writes back. Existing private mail is preserved in the archive and normalized into a
nonce-scoped historical mailbox within the same import. Exactly known unpaid
legacy harvest receipts are reconciled under the unchanged 20-mile rule;
existing shared plots, gifts and card state remain unactivated. Replay after reopening verifies the stored source
identity, source and destination digests, and all four profile pairs.

Actual checks: wrong source pin does not fence; successful source fence
survives reopen and rejects old profile/garden writes; wrong key, changed
ciphertext authentication tag and destination deny before writes; injected
late receipt failure leaves destination empty; exact replay after reopening,
wrong source identity denial, private receipt permissions, old source rows
unchanged, real saved wallet and crop readback, both activation gates closed.

Not a hosted, concurrent cross-cluster claim. Source and destination are
separate local PostgreSQL/WASM instances, not Supabase. Real production
fencing, backup/rollback authorization, transport key management, hosted
concurrency and all operational sidecar consumers remain required.

After the closed import/replay assertions, a separate synthetic-only
mail access phase enables four test accounts to prove sender/recipient-only
projection, other-world isolation and released lease rejection. This does
not activate the actual project or provide a hosted mailbox/send endpoint.

Legacy harvest reconciliation is deterministic before destination insertion:
only the difference between recorded receipts and already-settled counters
is credited to global inventory, lifetime harvest count and miles. The
old per-estate counters advance to received totals without merging old
fields; ambiguous, duplicate or overflowing amounts fail closed before
fencing. Partial-credit fixture and transaction retry verify no double
payment. Historical crops stay archived, not relocated or harvested.
