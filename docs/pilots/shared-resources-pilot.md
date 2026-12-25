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
