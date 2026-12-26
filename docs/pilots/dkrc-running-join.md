# Running together: opt-in blue flag pilot

The local four-role hill hamlet can evaluate whether a walking player is near
the active DKRC group. Joining is explicit (DKRC 러닝 합류하기), leaving is explicit
(러닝 그만하기). No automatic movement, teleport, inventory, payment, or saved state.
The pure `runJoinPilot()` gate checks the group is running, nearby trailing
position, safe public ground and minimum NPC distance. It rejects other worlds,
non-solo sessions, equipped tools, busy states and the reserved fifth member;
it cancels on departure, movement away, competing activity or the end of the run.

The 3D participant flag is independently solid blue, pinned along the pole edge.
`playerRunFlagPilot()` attaches at the existing actual `held-tool` mitten socket
as a separate sibling so it never overrides inventory or hides an equipped tool.
A normal player animation tick restores the arm when the flag is put away.

**This is an isolated component pilot, not wired into the shipped game**.
Actual game integration must expose the contextual action through `newcomersHere`
/ `neighbors` / action resolver, then apply the participant prop after normal
player animation with mutually exclusive task, casting, travel, mount, swim and
menu states in `playerMotion`. Movement remains the player's own input; if a
player asks for automatic following in the future, it must be separately opt-in
and use validated paths, never direct position assignment. For future DKRC-only
multiplayer, trusted world/member roster must suppress online characters as NPCs;
no shared inventory or authenticating a fifth member is done here. Multi-player
identity and actual game entry remain unverified.

Actual isolated PC (1100×720) and mobile (390×844) checks through
`tools/dkrc-run-join-preview.mjs`: real player and three club meshes, explicit
join/leave buttons, identical player position before/after, grip error 0,
monochrome leader map, blue participant flag, movement-away cancellation and
no page errors. The synthetic scene does **not** validate gameplay input,
actual world admission, live multiplayer or collision under full gameplay.
