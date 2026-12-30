# Five residents: dialogue rollout

Implemented first slice: preserve wardrobe IDs, character models, existing cottages and player affinity; fresh individual voices, reached-hobby context, an independent symmetric five-stage pair ledger and actor-bound factual greeting recall. An expanded collision-tested 18-slot rota now reaches all ten possible pairs; actual observed gatherings advance one stage per Korean calendar day, never downgrade. Local scoped records contain only pair/day and actor/resident greeting timestamps, no messages. Greeting recall is enabled for an identified profile or explicitly supplied active actor only, distinguishes yesterday from earlier dates, expires after seven days; old saves are untouched. Device-local records are not claimed to sync across devices; missing storage falls back to the current session. Active guest player roles are excluded from NPC interaction; integration must also supply connected roles for all players.

## Event support matrix (local pilot)

The plan is more than dialogue lines. Do not mark an event complete unless its required action/state is implemented and tested.

- S01 **implemented planning**: select location and intended day; permanent finite choice receipt. No claim that a picnic has already happened. S02 **implemented house investigation**: three illustrated evidence items, ordered inspection, reveal and local completion receipt; no accusation or penalty. Physical 3D clue placement and shared-party reactions are future visual upgrades; S03 unsupported: weather-aware indoor board games/cooking.
- B01 **pilot**: at an actual reached journal hobby, two guided study choices and saved completion. Café/bookstore-specific staging still needed. B02 unsupported: actual wishlist item trade (exclude seafood and boiled eggs).
- K01 **pilot**: choose a rest break, then finish an actual shared tea animation in outdoor dialogue. Café-specific staging still needed. K02 unsupported: photo captured to a real album; K03 **pilot**: choose a performance after the rest event, then actual local stage dance for 8 uninterrupted seconds while Kyungmin reacts from a distinct dry audience mark; no partner attribution. Real seated audience pose and group photo/album still needed.
- H01 **implemented interaction**: explicit player-selected concern about a limited cake reservation, then a reported success/sold-out outcome in another interaction on a later Korean calendar day (up to seven days). No claims of actual booking. H02 **pilot**: only during a genuine Hyoseon/Hyerin gathering, user joins and all three receive actual shared tea/snack motion for the required duration; no duplicate receipt, cancellation if a resident leaves. Season-specific desserts and actual group photo/album still needed; H03 unsupported: rain escort with an umbrella and arrival.
- Y01 unsupported: multiday mailed scarf and actual equip follow-up; Y02 unsupported: unique handmade dolls (no repurchase).
- All ten pairs have collision-tested routes, rotating scripts and polite cross-group scripts until friend stage.
- Real album, inventory uniqueness, remaining event timestamps and witnessed fact schemas require explicit domain implementation; no simulated gift completion, fake memory, or reward has been added. Local event state records only actor/event keys, fixed choice IDs and timestamps, no private chat, no profile schema migration.
- Cross-device shared relationship progress needs a bounded server-authoritative state design; no hosted migration or paid service introduced.

## Dependencies for the six unsupported events

- S03: home rain is currently disabled explicitly in `src/world/sky/island-weather.ts` (Amazon-only rain regression). Add a season-safe shared home-weather schedule, an actual dated picnic appointment, and an indoor group activity supporting both cooking and board games; test dry-day non-trigger and genuine rain reschedule.
- B02: capture a fixed catalog item interest explicitly, bind it to the actor and resident, then grant that actual item atomically with a one-time server-authoritative receipt. Do not generate a gift if no recorded interest or inventory grant, and observe the seafood/boiled-egg exclusions.
- K02: game photo capture at an actual seaside sunset, framing and selection, and a bounded shared authenticated album with explicit consent, retention and byte quota. A decorative static photo object is not a saved screenshot or shared album.
- H03: true home rain first, held umbrella prop, an escort route following the correct player to their own house, and arrival validation. Forecast dialogue must be omitted unless backed by actual implemented weather data.
- Y01: unique scarf catalog/equip asset, durable multi-day crafting state, actual mailbox delivery and inventory receipt, verified actor wearing event (not a guessed outfit).
- Y02: three separately identifiable doll props, two actual unique gifts with actor-bound durable inventory receipts and no repurchase path. Both real guests must be treated as players, not duplicate NPCs. No cooking or baking activity for Hyerin.

All seven implemented/partially implemented event flows remain **device-local** in this release. Cross-device claims need explicit server state, bounded schema checks and concurrent idempotency tests. Existing player profile and production database have not been modified.
