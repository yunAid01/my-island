# Expedition ensemble cast — 10 residents per expedition

Eight expedition islands retain four original core residents (stable story/clue IDs) and add six actual named supporting residents each. This supersedes the initial static roadside studio-rig pilot with the 48 original Claude cast, face, accessory and clothing recipes from archived snapshot `6351737238827e34532510b4d08eb27a76b9ecf1`. No duplicate villagers.

The six follow an island-specific, deterministic two-minute day plan: walk actual clear routes, choose favorite pastimes, meet friends and alternate talk/listen. They use real clearings separated from the core homes and wild spawn sites. Shared clock schedules require no extra save writes. Actual nearby players can speak to each; the story lines first use the unchanged four local clue IDs for each island, then the paired chronicle, while a separate action offers Claude's casual lines and pair conversations. No extra reward, mandatory grind or completion IDs. Home finale still requires the eight real chronicle codas.

Models are built one per frame only once ashore; no map preview models. At most three nearby new residents are visible on desktop (within 24m), two on low/mobile (17m), with existing core four unchanged. No new external assets or dependencies. Full-detail procedural rigs are retained; physical low-end FPS and zoom-level visual comparisons are still required before deployment.

Verification on isolated #47 base:
- 48 original names, face rigs, distinct relationships and gated mystery lines; all 10 distinct per expedition.
- Eight islands × seeds 0 and 1: nine clear activity sites, sampled dry schedule and paired activities; all pair scenes have valid dialogue. One narrow path edge corrected.
- All models: worst 21,390 triangles, up to 12 meshes. Additional upper bound desktop 64,170 triangles / 36 meshes; low/mobile 42,780 / 24 meshes. Mesh count is not measured GPU draw calls or device FPS.
- Synthetic real roaming approach to all six lava residents, story and casual dialogue, stale-distance rejection, no preview characters. 10 focused and 29 existing core/architecture regressions passed; typecheck passed.
- Private single-file bundle 4,388,491 raw / 2,095,937 gzip. Original guard FAIL: additional reclaim required, no cap change. No live deploy or real player data access. Browser portrait utility preserved; not run in this candidate.

Other zones unchanged: main home core roster is 5 plus four distinct Botta hosts in Kkuik; future-city resident model contains five; theme park has four Botta performers, two ticket staff and attraction guides, not a ten-person integrated resident mystery roster. These remain separate candidates. No save schema change or canonical monster slot change.
