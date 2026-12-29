# Custom landscape links (local prototype, issue #64)

- Select a start, up to six waypoints, and an end. Path width 0.9–2.8 m;
  stone, brick, or timber style. Five terrain samples per station follow actual
  island walking heights with a 2.6 cm paving allowance, modeled seams and a
  buried skirt. Sharp reversals, self-crossing, steep or obstructed strips
  are rejected.
- A bridge uses exactly two bank anchors, 3.2–48 m in length. It samples both
  bank approaches as well as the full deck footprint at 28 cm intervals.
  Camber is capped at 48 cm, ends match the walking surface, piles are
  sunk into the sampled real bed, and a single baked structure contains
  the rails, support frames and caps. Existing piers and decks are protected.
- Fences use grounded posts and grade-following panels with mid-span
  clearance checks; they reject water and steep slopes.
- Use the existing `linkSurvey(region, seed, reserved)` adapter; include all
  quest/NPC/lot footprints and existing dynamic player-owned placements
  in its reserved callback. Default protection is not a comprehensive
  lot/collision registry.
- `bridgeFloor(plan,x,z)` exposes the modeled deck surface to the future
  authoritative movement/placement overlay. It is deliberately not wired
  to production walking, persistence, inventory, funding or multiplayer.
- Actual Amazon 0 sample: bridge (-51,-24) to (-5,-24), 1.3 m width.
  Tests verify bank contact, finite geometry, submerged foundation and
  playback floor; this is not a live session playthrough.
- Visual inspection from all six sides is pending. No remote push, no
  deployment, no live data changes.