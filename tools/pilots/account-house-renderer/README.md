# Consent-scoped account indoor renderer (local pilot)

This narrow preview uses the existing actual account house grant and
editor SQL/JS contracts, not the legacy visitor's client-supplied room
state. A protected local scene bundle and explicit read-only house
observation capability are necessary. A visitor selects another seat,
requests a signed challenge, receives owner-approved short-lived code,
and supplies only the grant to the read adapter. Current same-world
membership and both lease generations are enforced by the existing
service-only SQL and signed grant. No private estate/asset metadata is
read into the renderer. Grant/challenge stay in memory and disappear from
the room UI; no save, publish, events or ACK functionality, no visitor
edit button. The visitor may not edit the owner's estate. Owner editor
remains scoped to the caller's own account, with no client owner field.

The room snapshot validates exact owner/revision, room/finish/piece
allowlists, existing actual furniture geometry and placement rules.
The approved renderer uses native `roomLayout`, `roomLights`,
`roomCamera`, and real `indoorPieces` models. One room (안방) is shown;
the visitor polls only once per 1.1 seconds while authorized/visible,
with revision-based no-op responses, so repeated polling never creates
furniture or writes a save. Revoked/expired grants or invalid readings
hide the scene; no fallback to peer state. Owner lease revocation is
observed at next successful poll; no instant push deletion claimed.

This is an isolated rendered consent transaction, not a full walk-in
room transition. Existing account home navigation remains separate;
actual authoritative spatial entry, owner editor UI, guest interactions,
other rooms, real device/provider sync and hosted activation are not
claimed. No production, real accounts, external services or billing
changes.

Run:
```
CHROMIUM_PATH=/path/to/headless_shell HOUSE_SCREENSHOT_PREFIX=/path/to/proof \
node tools/pilots/account-house-renderer/check.mjs /path/to/pglite/dist/index.js
```
Disposable owner has one already-owned bunny lamp. Same-world visitor
logs in through actual protected browser and receives owner wire
approval; owner wire edits current revision to place that one existing
unit. Visitor WebGL shows actual lamp geometry and updated revision,
retry is exact and only one unit remains, no new purchase/debit, other
world/visitor/save rows unchanged. Forged ownership, duplicate
placement, foreign approval/read and released owner grant fail closed.
