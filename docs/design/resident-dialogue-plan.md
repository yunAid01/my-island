# Five residents: dialogue rollout

Implemented first slice: preserve wardrobe IDs, character models, existing cottages and player affinity; fresh individual voices, reached-hobby context, an independent symmetric five-stage pair ledger and actor-bound factual greeting recall. An expanded collision-tested 18-slot rota now reaches all ten possible pairs; actual observed gatherings advance one stage per Korean calendar day, never downgrade. Local scoped records contain only pair/day and actor/resident greeting timestamps, no messages. Greeting recall is enabled for an identified profile or explicitly supplied active actor only, distinguishes yesterday from earlier dates, expires after seven days; old saves are untouched. Device-local records are not claimed to sync across devices; missing storage falls back to the current session. Active guest player roles are excluded from NPC interaction; integration must also supply connected roles for all players.

## Event support matrix (local pilot)

The plan is more than dialogue lines. Do not mark an event complete unless its required action/state is implemented and tested.

- S01 **implemented planning**: select location and intended day; permanent finite choice receipt. No claim that a picnic has already happened. S02 **implemented house investigation**: three illustrated evidence items, ordered inspection, reveal and local completion receipt; no accusation or penalty. Physical 3D clue placement and shared-party reactions are future visual upgrades; S03 unsupported: weather-aware indoor board games/cooking.
- B01 **pilot**: at an actual reached journal hobby, two guided study choices and saved completion. Café/bookstore-specific staging still needed. B02 unsupported: actual wishlist item trade (exclude seafood and boiled eggs).
- K01 **pilot**: choose a rest break, then finish an actual shared tea animation in outdoor dialogue. Café-specific staging still needed. K02 unsupported: photo captured to a real album; K03 unsupported: performance audience and actual photos.
- H01 **implemented interaction**: explicit player-selected concern about a limited cake reservation, then a reported success/sold-out outcome in another interaction on a later Korean calendar day (up to seven days). No claims of actual booking. H02 unsupported: joint tea and actual photo; H03 unsupported: rain escort with an umbrella and arrival.
- Y01 multiday mailed scarf and actual equip follow-up; Y02 unique handmade dolls (no repurchase).
- All ten pairs have collision-tested routes, rotating scripts and polite cross-group scripts until friend stage.
- Real album, inventory uniqueness, remaining event timestamps and witnessed fact schemas require explicit domain implementation; no simulated gift completion, fake memory, or reward has been added. Local event state records only actor/event keys, fixed choice IDs and timestamps, no private chat, no profile schema migration.
- Cross-device shared relationship progress needs a bounded server-authoritative state design; no hosted migration or paid service introduced.
