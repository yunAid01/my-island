# Signed checkpoint private WebSocket proof (local only)

Run with an existing free local PGlite and Playwright Chromium:

`CHROMIUM_PATH=/path/to/headless_shell node --experimental-strip-types tools/pilots/account-realtime-proof/check.mjs /path/to/pglite/dist/index.js`

Three independent browser contexts use genuine scrypt accounts and signed leases.
The existing PGlite movement authority checks bounded inputs, server time,
terrain and checkpoint CAS. Only a successful new batch receives an independently
P-256-signed public checkpoint. No raw identity, profile, inventory, nonce or
private signing key enters the broadcast. Proof is bound to world, canonical seat,
generation, exact checkpoint revision and a 2s expiry. Browser validates the
trusted server public key before handling the manifest's sender topic; a forged
or expired proof, old serial, raw pose, replaced socket or foreign channel cannot
become an authoritative observation. The sender does not get a durable ACK from
this broadcast; it only gets the original server CAS response.

Real loopback WebSocket messages drive the result, not HTTP polling or a mocked
browser socket; local SQL validates the provider grant-policy predicate for each
join/send/delivery. This **does not** test Supabase hosted protocol behavior or its
cached RLS revocation. No hosted routes, secrets, database activation, production
entry or billing has been changed. Client freshness must honor expiry; the
existing durable read remains necessary for recovery, idle state and provisioning.

Benchmark is local frame bytes only (not billing). [Official Supabase message
quota](https://supabase.com/docs/guides/realtime/pricing): free 2M messages/mo and
200 peak connections; [billing definition](https://supabase.com/docs/guides/platform/manage-your-usage/realtime-messages)
counts send plus each delivery. Maximum nine distinct active accounts occupy
5+2+2 seats; 3s continuous batches produce 33/3 messages/sec, ≈39,600/hr,
≈50.5h for the whole 2M ceiling ignoring other usage. 25% moving ≈9,900/hr.
Actual organization usage unavailable. Existing 8s grant/connection refresh
would cause ~4,050 grants and ~14,850 channel joins per hour at that occupancy,
even idle, and needs separate optimization. Provider RLS is cached until JWT
refresh/expiry ([authorization](https://supabase.com/docs/guides/realtime/authorization));
do not weaken the short expiry/quarantine or enable before actual staging proof.

## Stable connection experiment

The optional proof-only stable mode sends the documented private-channel
`access_token` event when the exact channel/seat/generation manifest is unchanged.
It does not synthesize a reply on success; channel/system failure disconnects.
Any membership/topic change uses a new socket, not the old channel authorization.
Actual loopback proof: two SQL-authorized refreshes without extra join/connection,
then a release removes that sender from the manifest and forces a new connection
with only the currently authorized channel. Hosted protocol/cache is unverified.
In particular neither this nor a signed coordinate proof prevents a revoked
viewer from seeing the prior topic during its cached JWT's remaining lifetime.
Do not deploy coordinate broadcast as private realtime.

`node --test tools/pilots/account-realtime-proof/cadence.test.mjs` estimates
a conservative 5s refresh margin, 20s JWT, separate 45s account lease. Ideal nine
visible seats 5+2+2 in one hour: 2,151 grants vs 4,050 every 8s (-47%),
1,071 lease renewals vs 4,050 (-74%), 33 initial joins + 7,887 in-band auth
updates vs 14,850 joins. Auth updates still cost provider RLS rechecks.
Hidden sessions must close and stop this schedule (fresh admission when
returning if lease expired); scheduling helper is not yet wired into renderer.
No movement writes or broadcasts while idle; credential traffic remains.
