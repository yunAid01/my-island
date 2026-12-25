# Shared tree and forage resources (local pilot only)

Current production: home tree cooldowns (Settlement.cut), flower/mushroom cooldowns (forage.picked), custom orchards and expedition tree cooldowns are private saves. Remote movement carries no authoritative resource claims. Shared garden uses CAS with durable per-seat receipts.

## Pilot contract

- Synthetic SQLite only; no hosted DB/API. Up to four seats per world, isolated scopes. Server-owned catalog names resources by region, fixed seed, kind and append-only slot.
- Monotone resource generation and server-clock cooldown: 1 hour for trees, 15 minutes for plants. Client sends only ID and expected generation; server checks catalog, proximity, zone/seed and axe ownership. Old packets cannot reward again after regrowth.
- Per-seat monotone safe-integer receipts grant tree 3 wood + 30 miles plus regional timber for expeditions; flower/mushroom one item. Receipt ack and inventory credit are atomic in the pilot transaction. A dropped response, restart or stale/duplicate command cannot credit twice.
- Maximum 1024-slot catalog and 96 KiB logical resource-state cap. Real archive limits are separate. Caller sees its own receipt and inventory only. Legacy private cooldowns, crops and inventory untouched.
- Fixture locations are synthetic, not actual player data.

## Rollout (not yet implemented)

1. Generate stable catalog from actual home forageSites, settlement trees and islandTrees per server-fixed seed. Exclude private orchard/custom farms. Verify slot migration and PC/mobile bounds. If concurrent expedition seeds exist, shard by world+region/seed with hard active catalog cap; never evict generations subject to replay.
2. Retain old private saves and inventory. Seed shared cooldowns only at a specifically approved authoritative cutoff, or wait one full hour for prior cooldowns to age out. Never run both private and shared online claim paths. On offline server, no local online rewards.
3. Use verified gameIdentity/world membership, never body identity. Scoped resource CAS validates authoritative movement snapshot and axe. Existing withRow archive limits: 192 KiB inflated/65,400 base64; measure actual records before a separate shard/RPC. Existing profile rows cannot all be written atomically: maintain durable per-seat receipts and atomic profile ack/inventory redemption like gardenSync. No reward before successful claim.
4. Preview-only client integration: workshop/settlement-view/life/island-forest overlay shared cooldowns and claim on action completion. Separate animation from reward. Realtime revision hints or bounded visible-area polling, no private inventory fanout.
5. Verify unauthorized/other-world claims, four seats same slot, concurrent CAS, dropped responses, reconnect, stale packets after regeneration, real two-device preview, stump visuals and archive pressure. Full checks and explicit migration/preview approval before production.

Run: node --experimental-strip-types --test tests/shared-resources-pilot.test.mjs

No changes to production APIs, migrations, save keys, bundle, CI or billing.

## Actual-catalog prototype (next local step)

`actual-catalog.mjs` uses the deployed home tree indices from `walk.trees` with their actual world scale, the original habitat slot IDs/coordinates from `forageSites()`, and the actual deterministic `islandTrees()` site indices for all eight expedition islands. The trusted prototype seed is 0 per island. On the #46 source this yields 449 distinct resources (208 home, 241 expedition), under the 1,024-slot limit. Four-seat logical resource state is 21,217 bytes before compression and 1,668 bytes gzip in the measured empty-ledger sample (not the complete account/archive size). A SHA256 fingerprint prevents silently reusing a catalog if its coordinates or IDs change after a DB restart. The receipt timber order must exactly match the existing personal `logBook`. No new plant, tree, or island IDs are invented.

`actual-store.mjs` is a local SQLite transaction core, **not a hosted API or production migration**. It verifies existing signed preview/test world tokens and one active 45-second lease per seat, and uses the token's world and role rather than body-provided identities. Only a trusted synthetic movement harness can supply the account pose; claim bodies provide resource ID and expected generation. It authorizes against the stored pose and existing axe, then commits resource generation/cooldown, receipt acknowledgment and the synthetic account reward atomically. Four seats see the same resources, only their own inventory/receipt. The old private cooldown and inventory fields are untouched. A full-hour migration quarantine blocks claims until pre-cutover private cooldowns could have elapsed; the persisted cutoff survives reopen. Production mode is refused.

Focused regression: real tree/flower contention, separate world scope, wrong token/environment, duplicate lease, forged claim metadata, lost response/DB restart and replay after regrowth, 15-minute flower and one-hour timber regeneration, old profile cooldown preservation. Run `node --experimental-strip-types --test tests/shared-resources-pilot.test.mjs tests/shared-resources-actual.test.mjs`.

Unfinished deployment prerequisites: the local prototype has synthetic accounts/poses, not an online movement authority; client currently still uses personal tree/forage bookkeeping. No hosting adapter, Supabase migration, real profile receipt schema, browser synchronization or multi-device preview was implemented. The final design must use a durable authorized transaction/RPC and existing membership/lease and profile authorization, register world-specific expedition seeds rather than assume zero, atomically redeem against the real profile revision, prevent concurrent private online claims, and disable reward on API failure. Overlay the authoritative cooldowns only after preview verification. No real saved data has been read or changed.
