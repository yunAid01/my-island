# Account house visit projection (local only)

Preserves the existing rule: invite the visitor into a room only after the
owner agrees. The signed challenge binds canonical world, actual viewer/owner
seats and both lease generations. Approval is possible only by the active
owner; a five-minute grant is also bound to the original viewer bearer hash.
No new persistent grant rows, no raw peer session nonce in the grant, and no
house writes. Both live memberships and generations are rechecked on reads.
Release or re-admission invalidates the old challenge/grant.

The SQL service wrapper retrieves the actual canonical account estate (not
seat modulo), projects only its own visual room slots, and constructs scalar
finish/furniture fields. The adapter validates the returned room shape and
bounds; no inventory, gifts, mail, raw account IDs or other world's data.
A matching revision returns null so a visitor only receives changed shapes.
Raw malformed nested fields fail closed; extra fields are stripped in SQL.

`node --experimental-strip-types tools/pilots/account-house/check.mjs /path/to/pglite/dist/index.js`

Actual isolated PGlite with real password admission: DKRC seats 1 and 4,
foreign Healing account; consent and refreshed room after real owner CAS;
no global inventory changes or world mutation, exact same-revision null, bad fields/forged challenge,
expired grant, denied cross-world/owner misuse, and revoked/rejoined lease
denial. Service execute-only role metadata checked. A local proof, not yet
connected to full game UI, provider, staging migration or live API.

The own-room editor accepts only validated existing furniture placements and
finishes, uses the canonical estate CAS, and advances an unchanged global
asset revision atomically so old whole-profile saves cannot overwrite it.
It rejects unowned furniture, impossible placement, foreign seat fields and
stale whole-profile save; an exact retry does not write again. Interior UI
and trusted in-room position are still required before hosting.
