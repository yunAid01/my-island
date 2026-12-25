# Five residents: dialogue rollout

Implemented first slice: preserve wardrobe IDs, character models, existing cottages and player affinity; fresh individual voices, reached-hobby context, an independent symmetric five-stage pair ledger and actor-bound factual greeting recall. Existing deterministic rota is unchanged; actual observed gatherings advance one stage per Korean calendar day, never downgrade. Local scoped records contain only pair/day and actor/resident greeting timestamps, no messages. Greeting recall is enabled for an identified profile only, distinguishes yesterday from earlier dates, expires after seven days; old saves are untouched. Device-local records are not claimed to sync across devices; missing storage falls back to the current session. Active guest player roles are excluded from NPC interaction; integration must also supply connected roles for all players.

## Remaining content and dependencies

The plan is more than dialogue lines. Do not mark an event complete unless its required action/state is implemented and tested.

- S01 plaza picnic planning; S02 cake clue investigation and reveal; S03 weather-aware indoor board games/cooking.
- B01 studying progression in café or bookstore; B02 actual wishlist item trade (exclude seafood and boiled eggs).
- K01 café day off; K02 photo captured to a real album; K03 performance audience and actual photos.
- H01 prior factual worry and next-day follow-up; H02 joint tea and actual photo; H03 rain escort with an umbrella and arrival.
- Y01 multiday mailed scarf and actual equip follow-up; Y02 unique handmade dolls (no repurchase).
- Remaining cross-group meetings need dedicated collision-tested routes/hobby animation; current observation only covers the existing rota. Dialogue pool supports all ten pair keys, with polite cross-group scripts until friend stage.
- Real album, inventory uniqueness, event timestamps and witnessed fact schemas require explicit domain implementation; no simulated completion, fake memory, or reward has been added.
- Cross-device shared relationship progress needs a bounded server-authoritative state design; no hosted migration or paid service introduced.
