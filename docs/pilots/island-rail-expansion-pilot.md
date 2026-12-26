# Additive island railway pilot

> 2026-12-26: 사용자가 본섬 전체를 도는 노선을 골라 이 시범 노선과 동쪽 땅은 뺐다. 같은 자리에는 혜린의 집 섬이 있고 걸어 다닐 수 있다. 지금 노선은 `src/world/island-rail/{line,stops,timetable,seats,footing}.ts`와 `src/render/island-wide/`에 있다.

Claude handoff: exact clean source `cb83582e56d88a73029769b1b214631847e71d17` (all 20 rail model and planned-route files preserved). The proposed 460–510 m loop required raising south-bank land and would pass through the legacy island, so it is retained as a planning reference, not blindly placed through existing personal plots or resources.

This first functional slice uses a new eastern annex, a graded walkable bridge from the existing northeast beach, five original named stations (노을멍역, 아침먹고역, 깜깜끝역, 반짝돌역, 다모여역), a shared-clock circular train with 조다현's driver model, two guarded crossings, connected paths and central compass plaza. Four fenced future plots are clearly marked reservations, not new player homes or purchasable buildings. Existing owner and guest homes remain at their existing addresses.

The original `ground()` terrain/placement and farm rules remain canonical; only `walkingGround()` and the map include additive annex land. No old soil, forest/forage slot, resident, bed, inventory, building, profile record, marina berth, city station or database schema is relocated. New land is not eligible for legacy planting. Existing beach overlap is restricted to the dry access bridge entrance. Role-specific seats use real train path and each journey returns the avatar to the next station's walkable approach. Save capture is suspended aboard and resumes only at the platform.

Validation:
- Original Claude model and route tests plus expansion tests: 12 passed, including all five station and four plot routes, legacy ground untouched, distinct four-player seats and guard crossing clearance.
- Synthetic local PC 1280×720 and mobile 390×844 actual browser: old shore → full map walking route → boarding by click/tap → moving train → next station safe dismount. Controlled timetable only; actor position injected only once on the old shore. No deployed accounts, hosted writes or live profile data. Browser run preceded visual-only paving and meadow additions; the route, crossing and boarding rules are identical.
- Original graphics and test budgets remain enforced. Final measured private bundle at this isolated baseline exceeded +20% (raw 4,305,872, gzip 2,067,911 B); deployment is blocked pending audited lossless budget recovery.

Not yet complete: all-player real network ride/session tests (public position updates exist, no new authoritative rail boarding packet), live profile reconnect from annex, pet carriage choreography, support for new personal house building/ownership, full main-island redesign and complete requested 7 crossings. Actual low-end phone frame rates not measured. This pilot must not be represented as full redesign or production release.
