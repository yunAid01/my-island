# Four-world resident identity and hill-home readiness

The legacy local hill hamlet preview remains unchanged and cannot allocate a
fifth real player. Its historical `seat:4` is a **physical reserved lot**, not
an account-admission role. The new pure `fifthHillAssignment` resolves the
owner by stable `taeyoung` account in a complete trusted DKRC roster. The
current synthetic DKRC membership puts Tae-young at admission role 2 and
Seoyeon at role 4. Tae-young's fifth lot is the same existing northeast house
(40,-128); other four player homes/IDs and all old worlds remain unchanged. Explicit physical
lot assignments are independent from login role:

| Lot | Map coordinate | DKRC | 장호원 | 힐링 | 복슬 |
| --- | --- | --- | --- | --- | --- |
| 0 lower-left | (-119,54.6) | 지원 | 지원 | 지원 | 지원 |
| 1 lower-right | (118,54.6) | 예진 | 예진 | 예진 | 예진 |
| 2 upper-left | (-120,-46) | 서연 | 효선 | 경민 | unassigned |
| 3 upper-right | (121,-46) | 범진 | 혜린 | 진주 | unassigned |
| 4 hill | (40,-128) | 태영 | public park/NPC | public park/NPC | public park/NPC |

DKRC physical lot order maps to admission roles `[0,1,4,3,2]`. `worldHousePlan`
requires the complete current-world membership to match these owners;
no fallback to seat number. Unassigned lots retain legacy geometry, not a new
claim or deletion. No house positions or old data are modified by this plan.

A real activating migration must obtain estate footprints from **all five**
authenticated members and shared land, check every conflict, and preserve the
old layout if any record overlaps. No silent relocation, deletion, refund or
new hosted write. This patch returns conflict indices and does not reserve a
live plot. Four-person worlds keep the park and ordinary house policy.

`validatedWorldRoster` accepts only a complete exact-capacity current-world
membership projection `(worldId,capacity,members[{accountId,role}])` plus
current authenticated active lease roles, with uniqueness and range checks.
This is a contract for server-verified data, not authentication in the client.
It must receive data from the authorized current-world endpoint; public
catalog and pose packets contain no account roster. No caller in main.ts
activates this yet; `neighbors.setWorldRoster` refuses other-world or invalid
snapshots. If an active member matches an NPC, the current model, dialogue,
nearby actions and finder are suppressed (not duplicated). Offline member
uses the same original instance, and stable `kang` wardrobe key maps only to
`kyungmin` account. Existing legacy `Understudies` continues when no new
verified roster exists. A lease disconnect must not clear the last verified
roster on client guess; wait for a fresh authoritative snapshot.

`canRunDkrc` is the DKRC-only group-run readiness predicate: all three club
NPCs offline, other worlds do not run the DKRC event. Actual shared schedule
membership changes, safe phase transitions, 5-player control/house save/UI
integration and trusted roster endpoint are still required. Do not turn on
any new world/hamlet just from this predicate or account token.

Focused world tests cover all 4 capacities, distinct role 4, malformed and
partial snapshots, stable identities, fifth-plot/preflight conflict and legacy
preservation. `roster-visual-check.mjs` exercises actual resident controller
with synthetic trusted role 2 and role 4: active model hidden and removed
from finder, same model UUID restored after offline, count remains one.
No hosted real membership or save read/write, and no production activation.

### Read-only account scene adapter

`accountPreviewResidents(scene, initialLease)` is separate from the legacy resident controller. A verified preview connection can supply `setRoster(roster, currentLease, snapshotValidUntil, now)` using its authenticated same-world membership and authoritative active leases. The complete roster and fixed owner/plot mapping must validate, the current account seat must be active, and the freshness deadline must not exceed the verified local lease. An unknown, malformed, expired or wrong-world roster immediately hides all member understudies. This adapter never infers an offline person from an absent pose packet and never reads or writes legacy storage. Call `draw(sharedClockSeconds, now)` and `clear()` at shutdown. It intentionally has no dialogue, home entry, wardrobe writes, or account progress actions. Models are lazily made once per canonical account and reuse the five existing safe plaza walking lanes by physical lot rather than role.

The preview transport currently has public role/pose snapshots only, not a complete trusted roster. Do **not** use the public catalog, browser hardcoded membership, or pose activity as authority for this adapter. Until the authenticated provider supplies roster + current active lease identities (including active players who have not published a pose), it remains hidden, and public login confirmation and production `gameReady` stay unchanged. The synthetic render tests exercise all four exact world rosters, identity/lot mapping, active/offline transitions, stale/wrong generation rejection and route safety; they do not establish live-server freshness or account admission.
