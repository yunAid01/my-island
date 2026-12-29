# Local gear progression and dungeon prototype

This isolated pilot never changes existing equipment IDs, owned inventory, routes, cloud data, or production. It introduces 400 fictional game-only catalog IDs (8 island styles, 5 toy/fantasy tools, 10 tiers), exploration milestone requirements, local crafting/equipment with owner/world/revision checks, eight distinct route boards and three cooperative clue gates plus readable game monster pattern responses. A solo mode requires two clues; group mode requires three. Main island is not a dungeon.

Run with existing dependencies:
- node --test tests/unit/world/gear-dungeon-prototype.test.mjs tests/render/gear-dungeon-prototype.test.mjs
- node tools/pilots/gear-dungeon/check.mjs

Five tests passed after geometry corrections, including 120 sample gear models and all eight dungeon boards with finite bounds. Initial standalone browser run passed actual local craft/equip, tier gallery, two-member puzzle/response/exit flow, eight dungeon scenes and mobile screenshot. That run predates support corrections and six-view hooks. Updated test harness offers front/back/left/right/top/bottom and renderer counters; the updated Chrome run and visual six-view review remain pending to avoid saturating the shared Book5. All actual captures remain local-only. No frame rate or live multiplayer claims. Pilot route and crafting data are isolated mocks; no game input, world map navigation, combat integration, cloud account state or production save migration implemented.