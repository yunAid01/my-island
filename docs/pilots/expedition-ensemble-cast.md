# Expedition ensemble cast — 10 residents per expedition

Eight expedition islands now retain their original four core residents (stable existing story/clue IDs) and add six named supporting residents each. Each has a job, named relationship with another resident, distinct authored testimony and an interpretation/revelation unlocked by real existing clue progression: first three supporting turns after two local core clues; final three after the existing paired-island coda. No reward, extra required grind or completion ID.

Placement uses the current obstacle-checked island path network. Six deterministic sites are selected beside roads with safe dry connections, clearance from core homes/activity spots and wild encounters, and separation of at least 4.4 game metres. They are actual rendered conversational NPCs, not menu personas. Existing core four continue their original daily routines. Supporting six currently hold distinct roadside roles (idle/gesture/greeting animation, not new autonomous schedules or houses). Only current island/player-near models are lazily instantiated; at most three additional visible and animated simultaneously, with no preview models before a traveler enters. Reused studio rig variations have distinct outfit tint, badge, size and stable name. No additional downloaded geometry, texture or audio.

Validation:
- All 8 expeditions × seeds 0 and 1: 6 different accessible locations each; all 10 names distinct per island, 48 supporting names unique, relationship target exists in the actual roster.
- Supporting studio model geometry measured maximum 2,864 triangles; 3 visible upper bound 8,592 triangles. This is static geometry count, not measured device FPS.
- Synthetic actual approach to all six lava supporting residents: correct name/role/dialogue, distance revalidated, max three visible, hidden when preview absent. Production browser/two-device visual QA not run.
- Four focused tests and typecheck passed, source-size gate passed.
- In-memory esbuild on isolated a1eb79ea base: 4,267,606 → 4,285,837 raw bytes (+18,231); gzip 2,045,500 → 2,052,983 (+7,483). Exact combined release needs independent bundle-budget check; do not alter guard.

Other zones are deliberately unchanged in this slice: main home core roster is 5 (plus four distinct Botta hosts in Kkuik, and separately existing shop/utility staff); future-city resident model explicitly contains five characters; theme park has four Botta performers, two ticket staff and existing attraction guides, not a ten-person integrated resident mystery roster. These are candidates for later tailored arcs, not falsely counted here. No changes to production, account data, save schema, existing core resident IDs or monster indices.
