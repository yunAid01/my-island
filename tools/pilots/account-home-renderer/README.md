# Account named-home renderer (local private pilot)

This extends the previously verified server checkpoint navigation, not
the production legacy game. The local adapter explicitly enables home
navigation only when its checkpoint gate and current-world roster
projection are both available. An account preview session accepts that
capability only for a verified batched movement connection and the
trusted roster adapter; it rejects simultaneous farm/resource navigation
controllers in this small pilot. Default, read-only, non-batched and
legacy behavior remain unchanged. No account gate or production config
is enabled by the code.

The button finds only the current user's physical lot by current
roster membership and admission role. It uses existing static
collision/terrain pathfinding and directional fixed-slot movement
samples. It never sends destination coordinates or elapsed time,
teleports, or accepts peer state as proof. House target is cleared if
roster authority disappears/changes, manual controls intervene, window
blurs or a session fails. Arrival appears only after the server confirms
the foot and the movement batch settles. A gated desktop camera follows
actual rendered height/position just as the mobile camera does.
Existing named cottage signage and world ownership remain presentation
only; no interior action or account estate writes are added.

Local browser command:
`CHROMIUM_PATH=/path/to/headless_shell HOME_SCREENSHOT=/path/to/arrival.png node tools/pilots/account-home-renderer/check.mjs /path/to/pglite/dist/index.js`

The harness uses disposable password-authenticated accounts, the real
local PostgreSQL checkpoint and roster functions, protected scene
bundle and browser WebGL. It tests nonmember rejection, exact own
named home, forged coordinates rejection, confirmed arrival and
publication, unchanged saves, and logout. No hosted data or provider
network is used. It does not prove hosted transport, other home
visuals, independent device synchronization, or simultaneous use of
farm/resource/home route controllers.
