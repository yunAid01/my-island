# Canonical crop-only peer view (local proof)

`node --experimental-strip-types tools/pilots/account-personal-farm/check.mjs /path/to/pglite/dist/index.js`

This separate SQL prototype uses the signed active nonce, canonical account
membership and same-world estate rows. It returns only ordered seat numbers,
fixed plot crop/dug/watered state, and free-plot geometry/growth fields. The
service RPC builds explicit scalar-only fields; the adapter validates complete
2/4/5-seat shape and existing free-plot limits. No account IDs of peers,
profile revision, inventory, private mail, house contents, or receipts become
client data. Even malformed private fields are not forwarded. Only the service
role can execute SQL. Viewer world and seat are checked against signed identity;
a request cannot choose another world/seat or mutate anyone's plots.

The local proof seeds separate personal crops for 2/4/5-seat worlds; a private
seat4 estate CAS changes its crop and the other viewer sees the new state.
Foreign world, other private crops, assets and world ledgers are unchanged.
Malformed nested values fail closed. Forged identity, released nonce, raw
unauthenticated roles and mutation operations are rejected.

No hosted migration, live API/allowlist, realtime provider or visual connection.
Private meadow beds and house decoration projection need their own scoped
contract, and legacy source archive/migration remains separate. No provider
traffic or paid dependencies.
