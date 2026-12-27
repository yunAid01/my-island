# Five-seat public realtime client pilot

Local-only; no real provider, accounts, saved worlds, or production API changes. The standalone client is not imported by the legacy application or bundle. It accepts a verified lease (literal seat 0–4, world and generation, expiry), explicit public-pose fields only, and transport functions. It never aliases seat 4 to 0/1 or reads pair inventory/garden/tank data.

The client coalesces ordinary pose updates at a minimum 500ms, sending latest positions on direction changes and periodic 3–4.5s refresh. Distinct action transitions are queued with serials and retried until acknowledged; overload fails closed and retains the queue. The consumer must actually stop accepting new online actions when update returns false or ready becomes false. The local broker checks signed account identity for one active world, peer fanout, and an explicit synthetic budget; unknown budget blocks publication. Per-receiver acknowledged essential-event queues illustrate the additional reliable-delivery contract absent from the current realtime provider. Current local token accounting covers sends + receivers, not provider requests/ACKs/other traffic; do not infer a production forecast.

Run `node --experimental-strip-types --test tools/pilots/world-presence-client-check.mjs`. Five independent clients use signed local admission, and a sixth observer uses another world. The fifth literal seat publishes dig/water/stop and each of the other four receives the transitions in order; another world sees none. Release removes the avatar, and the common account cannot simultaneously claim two worlds. Unknown budget preserves queued action and blocks future action.

Not yet activation-ready: integrate the authenticated account lease/token and actual provider budget, robust wire snapshots with ordering/epoch fences, essential ACK persistence/reconnect and actual provider accounting (including receipts), source-clock interpolation/prediction through collision, trusted account NPC suppression, real five-player renderer/input/controller fixes and authoritative save mutations. The 5-client test is synthetic Node, not five browsers or a live game. Existing four-seat runtime remains unchanged. Do not switch the admission gameReady flag until these contracts and exact integrated preview tests pass.

## Actual isolated browser proof
`CHROMIUM_PATH=<local chromium> node --experimental-strip-types tools/pilots/world-presence-browser-check.mjs` bundles a local-only page with actual `friend()`, `applyAvatar()` and `work()` rigs; starts loopback synthetic admission and transport. Five separate browser contexts and a sixth different-world context render actual player models. Desktop 1280 and fifth-seat mobile 390 verified literal five actor roots, no cross-world actor, movement to x=7.5, dig transition and visible working-shovel mesh on four remote screens, seat removal and generation-increment reconnect, zero page errors. Only loopback requests allowed; screenshots under .local-only. This does not exercise the full game map/controller, real devices/latency or production server; existing 4-seat game remains unchanged.

## Actual home island integration proof (read-only)
`ACCOUNT_SCENE=1 CHROMIUM_PATH=<local chromium> node --experimental-strip-types tools/pilots/world-presence-browser-check.mjs` runs the same six independent signed contexts, now with existing `homeScene()`, matching `span/rise`, original terrain/compass plaza and real game models. `accountWorldScene` allocates literal role+generation actor roots; uses existing `peerMotion`, `advance`, `walkingGround`, real static collision predicates, and queues received action visuals. Local movement is confined to a dry plaza lane; no inventory/profile/mutable resource controller, no legacy pair/seat remapping, no NPC duplicate claim, no full game entry. Two initial runs detected lease/pose expiry during slow software rendering, fixed in test entry via independent lease renew and coalesced pose flush. Final run passed all five visible, role4 move/dig with actual shovel, unrelated world isolation, leave and reconnect, zero page errors. Actual test-only browser runtime, not a production provider or physical-device performance test.

## Private entry consumer
`startAccountPreview({parent,ticket,adapter})` in `src/app/session/account-preview-entry.ts` is a reusable private host entry, not an additional public loader or legacy mode. `openAccountPreviewSession` accepts only fresh aw1-format admission and exact authenticated world/role/generation/capacity, requires authorized account profile and explicit verified-provider-budget read-only mode. The private adapter is responsible for actual signature/lease/profile verification and cached trusted transport snapshots. It never decodes a token to choose identity. Profile state is stripped before scene allocation, token stays in memory, no legacy `seatRole` or writable controller. Read-only plaza movement uses keyboard/WASD or existing touch pad, wave is a public event, independent flush and renew, and any unreliable provider/readiness failure disables controls and releases. Exit cleans up the renderer, input and transport.

Local actual-browser check: `CHROMIUM_PATH=<local chromium> node --experimental-strip-types tools/pilots/account-preview-entry-browser-check.mjs`. Uses the existing local broker with synthetic signed aw1 tickets checked by the existing server verifier, denies an unauthenticated request for the test entry bundle, tests 1280/390 with keyboard/touch and actual peer avatar presence, received wave, logout/actor disappearance and no token persistence. This is a local fixture with synthetic profile, not staged DB or provider verification. Pure admission test: `node --experimental-strip-types --test tools/pilots/account-preview-session-check.mjs`.

The public admission screen still reports gameReady:false and releases account tickets. A real private preview bundle delivery adapter plus hosted sender-bound realtime provider/ACK/budget and account migration/profile readiness must be proven before any integration toggle. No changes to public loader, legacy /api/game, production config, actual accounts or data. The backend must not misrepresent this read-only entry as complete gameplay.

## Server-authoritative outdoor movement bridge
Private preview adapter may now explicitly opt into `authoritative-account-preview` with a movement port. Initial position and every rendered/public position are derived from an accepted server reply, never from frame time, requested coordinates, or legacy seat mapping. The client emits at most one pending direction/sequence command per 250ms of active input, retries exactly that command on a lost ACK or bounded busy/rate/storage failure, and fails closed on invalid sequence, position, auth or exhausted retries. Idle sends no movement requests; the previous read-only mode remains separate. The current scene supports only home, field mode, seed zero; it refuses a travel/other island reply rather than pretending the home scene represents it. No shared mutation buttons are enabled here.

`AUTHORITY_DB=<local PGlite dist/index.js> CHROMIUM_PATH=<local Chromium> node --experimental-strip-types tools/pilots/account-preview-entry-browser-check.mjs` exercises the same private entry browser test against actual local PostgreSQL draft schema/lease/progress functions, signed aw1 account identity, real accountProfileTransaction, accountMovementAuthority, and local presence broker. The fixture overwrites public position fields using the server's trusted read; client coordinates are never authoritative. Desktop and mobile separately control literal seat4 with keyboard/touch, a second signed peer observes the exact final confirmed position after coalescing, an injected x=999 command is rejected, and movement does not write profiles/worlds (6 accepted moves; only two fixture initialization writes). Existing five-account movement/hunt test independently exercises real region paths, five paid crossings, shared monster HP/death/rewards, replay safety and cross-world isolation. The browser does not yet exercise the expedition/hunt interaction, nor five simultaneously authority-connected browsers, nor a hosted adapter. Those and provider cost/lease/transport readiness remain gates; no live route, production flags, user data or legacy runtime changes.

## Five simultaneous browser transports (2026-12-27)

`ACCOUNT_BROWSER_FIVE=1 ACCOUNT_BROWSER_WIRE=1 AUTHORITY_DB=<local PGlite dist/index.js> CHROMIUM_PATH=<local Chromium> node --experimental-strip-types tools/pilots/account-preview-entry-browser-check.mjs` opens five independent browser contexts using the same signed account session, movement authority and presence client as the rendered preview. All five saw four peers; every seat's accepted movement converged to all four recipients, seat4's greeting was ACKed by all four, an additional other-world sender remained isolated, and seat4 release propagated. Ten accepted moves and six fixture-initialization writes across six accounts; walking caused zero profile/world writes. No tokens persisted in browser storage.

Without `ACCOUNT_BROWSER_WIRE=1`, the harness attempts five simultaneous WebGL scenes with the same assertions. This cloud software-rendered run could open five contexts but repeatedly lost seat4's lease before all five snapshots stabilized; reducing software rendering cadence did not establish a pass and was reverted. The private preview now renews once after scene assembly before mounting; this does not extend expired leases or weaken authentication. Five physical devices, rendered five-way synchronization, hosted authenticated admission/provider delivery and actual legacy cutover remain unverified. Do not infer gameplay readiness from the network-only run.

## Mixed-renderer discriminator (2026-12-27)

To distinguish fifth-seat identity or late entry from a saturated software GPU,
`ACCOUNT_BROWSER_FIVE=1 ACCOUNT_BROWSER_MIXED=4` selects one real Three.js
renderer and four independent wire-only browsers. Set
`ACCOUNT_BROWSER_MIXED=0` to render seat 0 instead, or
`ACCOUNT_BROWSER_MIXED_LAST=1` to open the selected renderer last. Use the
same AUTHORITY_DB and CHROMIUM_PATH as above; ACCOUNT_BROWSER_DEBUG=1 records
only lease timing and seat indexes. All three configurations passed on the
local software-rendered cloud computer: five live snapshots, all-to-all
confirmed movement, greeting ACKs, isolated foreign world, release and zero
walking DB writes. First completed rendered frame after mount was 697 ms
(seat 4 first), 802 ms (seat 0 first), and 998 ms (seat 4 last). Initial
renewals had 41.7–41.9 seconds remaining and 2–3 ms response time; periodic
renewals retained approximately 37 seconds, without modifying lease TTL.
This rules out a reproducible seat-4-only or late-entry problem in this
mixed test. It does NOT certify five simultaneous WebGL renderers,
five physical devices or full hosted gameplay. Do not relax lease expiry.

The authority fixture now enters each synthetic account through the real
scrypt/password admission RPC and nonce-bound lease, replacing the prior
directly minted aw1 test ticket. Passwords and salted hashes are generated
in memory only for the disposable local DB, never printed or stored in
browser. Fifth-rendered-last mixed run with this exact stronger auth path
passed five live peers, all-to-all server-confirmed movement, four greeting
ACKs, foreign isolation and release (10 moves, 6 initialization writes,
zero movement writes; first rendered frame 810ms after mount). The separate
local presence broker remains synthetic, not a hosted Realtime provider.
