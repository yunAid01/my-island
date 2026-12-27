# Four-world account entry: actual public client, not game activation

`web/index.html`, `arrival.css` and the inline-built `island-loader.js`
retain the legacy Kkuik entrance and its `/api/game` path. If `/api/world`
returns `accounts.available=true` with the exact public four-world catalog,
the player can choose DKRC / 장호원 / 힐링 / 복슬 and type a private ID and
password. No public names, account IDs, roles, membership counts or rosters.
Older invitation-only preview worlds are not offered in this account panel.

The account request uses the exchange contract `{op:'account-login',worldId,
loginId,password}` over the same origin. Password input clears immediately;
no local/session storage, game body dataset, URL or console persistence.
The transient server account token is used **only** to release the temporary
account-verification lease (`account-release`). A switch or pagehide releases
it as well. Unknown catalog, auth failure, nonmembership, rate limit and
unavailable service cannot enter a new world. Existing login remains available.

`gameReady:false` is intentional. Even a future readiness bit is not enough
to call the older game loader: the old role%2, 4-seat profile and channel
protocols are not a verified account runtime. The page shows account check
success, then waits for the separate real runtime handoff. No game bundle is
requested and no migration, saving, or world admission is enacted by this UI.

`tools/pilots/account-admission/entry-client-check.mjs` exercises the actual
public HTML/loader/CSS on PC 1280×720 and mobile 390×844 with the local
account validator and an in-memory adapter for the exact proposed endpoint.
Four world labels, eight valid synthetic sign-ins (including fifth seat),
nonmember denial, empty password/ID after use, release, no game requests,
no storage and legacy fallback pass. This is not a hosted SQL or real account
browser test. The production route remains untouched.
