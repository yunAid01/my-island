# Synthetic staging only (operator instructions)
For the isolated staging database with one preview save key, see the
[estate rehearsal](estates/README.md). Keep the key and the original
empty-project checks intact. Never mix the two fixture lifecycles.

This is not a runtime migration or a login setup for actual players. The only target
is new project `mlmbhuvndgqysjeqlehm`, with the independently observed PostgreSQL
cluster SHA-256 enforced by every generated SQL script. Never use the production
project or production keys. The script makes no network requests while generating.

1. Verify the exact guarded bootstrap readback first: 9 private static roster keys,
   15 roster slots, no enabled worlds/accounts, no legacy profile/save-key rows, no
   live grants or auth users. The existing internal roster is used for referential
   integrity; the new login IDs are randomized synthetic labels, not anyone's name.
2. Generate in an operator-controlled, encrypted/private filesystem (directory 0700,
   files 0600): `node --experimental-strip-types tools/pilots/account-admission/stage/fixture.mjs .local-only/staging-fixture-unique`.
   Keep the manifest on that filesystem; never upload, share, commit, paste into chat,
   or print it. SQL contains only salted password hashes, not plaintext credentials.
3. Review and run **seed.sql only** in the verified staging SQL editor. It is atomic,
   requires pristine rows, creates nine random UUID-backed synthetic accounts and
   exactly 15 disabled memberships, plus independent validated starter assets. This
   cannot be used for actual migration. All three readiness counts remain zero.
4. Only for an explicitly approved staging preview API smoke, run enable.sql in that
   same verified project. It opens only the synthetic roster; `gameReady=false`
   and the realtime gate stays false. Do not configure any production deployment.
   The staging preview server must separately be configured using a freshly generated
   signing secret and new staging-only service secret; no browser/public env values.
5. Use the exact verified Vercel preview deployment origin (not production/alias).
   Securely set process environment `ISLAND_STAGE_PREVIEW_ORIGIN`,
   `ISLAND_STAGE_PROJECT_REF=mlmbhuvndgqysjeqlehm`,
   `ISLAND_STAGE_SMOKE_APPROVED=1`, `ISLAND_STAGE_SERVICE_KEY` (new-stage secret;
   never echo or include in shell history). Run:
   `node --experimental-strip-types tools/pilots/account-admission/stage/smoke.mjs .local-only/staging-fixture-unique/manifest.json`.
   No redirects; explicit HTTPS allowlist, exact staging service readiness, random
   fixture credentials, short timeouts. The runner forces release in finally.
   If unavailable, blocked by deployment protection, lease expired, rate-limited,
   or any check fails, do not mark hosted smoke passed. No retry loop.
6. When finished, remove preview-only settings, then execute cleanup.sql in verified
   staging SQL editor. It checks exact account UUID set, scopes deletions to that set,
   refuses shared state changes and never drops schemas or deletes legacy rows.
   Client/IP hashes and unknown rate-limit buckets are not deleted; they expire under
   the existing bounded gate. Do not reuse fixture IDs or passwords. Securely delete
   local manifest once no longer needed; restore closed account readiness.
   This cleanup is not appropriate if a real user or shared data is present: stop.

Local reproducible proof uses an already available PGlite installation:
`node --experimental-strip-types tools/pilots/account-admission/stage/check.mjs /path/to/pglite/dist/index.js`.
Only that test substitutes a local cluster fingerprint. It runs actual PostgreSQL
schema and server auth/profile handlers, not an external request. It does not
certify hosted auth, Realtime, game entry, migration or real devices.
