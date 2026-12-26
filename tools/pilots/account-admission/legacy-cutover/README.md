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
