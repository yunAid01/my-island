# 주민 생활 후속 프로토타입 (Issue #64)
**Base:** 4048814e871d3dac27d75fab52d71d90b38d9b65. Local-only isolated worktree; no deployment or database migration.

## Implemented
- Game-cast data for 18 existing home-island characters and five individually authored Easter eggs per character (90 lines); time/weather/activity/place selection seeded by world and day. Existing dialogue remains available.
- NPC first introductions use game identities only, known group relationships from existing dialogue. Near stationary cross-group meetings can be overheard via the same contextual script; observed encounters persist locally (world-scoped) and progress at most once a day.
- DKRC private-to-listener presentation: automatic overhead text is just "…", full original script opens only via nearby explicit interaction. Existing direct interaction remains.
- Detective, 3 cases of 3 fixed clues: validates clue identity, actors 0–4, duplicates and world. Local scoped progress, no money/reward changes. Existing cake mystery and resident events unchanged. The actual resident interaction and list include the local clue UI and summary.
- Pure world-seeded opportunity selection for group run/fish/swim/shop/train/pet/campfire/rest/picnic, weather/time restrictions and cast preferences; these are not physical movement orders. Existing tested paths and poses remain the default.

## Verification
Run:
- node --test tests/unit/world/residents/living-prototype.test.mjs tests/unit/world/residents/club-chatter.test.mjs tests/unit/world/residents/resident-relations.test.mjs
- node node_modules/typescript/bin/tsc --noEmit --incremental false
- node tools/pilots/resident-living-review.mjs (existing Chrome, local HTML file and actual bundled dialogue/treasure controller; screenshot files in ignored .local-only/resident-living)
The visual harness demonstrates first introductions and a case completed by three actor selections, not actual simultaneous multiplayer or the final island scene.

## Still to verify/integrate
Authoritative per-world state and personal discovery records, server permissions, reconnect/replay consistency across real clients; all residents (including 8 travel islands and legacy animal roster); collision-verified train, pool, running flags, pet and campfire path/action adapters; actual PC/mobile full island gameplay and rendering. Do not present this as a live release. No remote push, database, config or secrets touched.