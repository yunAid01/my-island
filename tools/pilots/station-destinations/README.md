# Station destination picker proof

Run from repo root:
`CHROMIUM_PATH=/path/to/local/chromium node tools/pilots/station-destinations/check.mjs`.

The new modal is connected to the existing walking/nearby station entry;
explicitly following a friend to Future City continues using the existing
direct city fare flow. No new travel ID, fare, profile value or server
operation is introduced. By default Campus is disabled and labelled
"준비 중". A future verified peaceful campus travel handler can supply
the optional callback to `city.choose(cityRoute,ready,campusRoute)`.
Selection alone never changes miles, saves or scene. A caller must own
the actual verified route, fare and arrival/return rules.

The standalone browser proof uses only synthetic callbacks and local
in-memory esbuild output. It validates 1280×720 desktop and 390×844
touch viewport, focusable modal, touch targets, layout, cancellation,
Escape, duplicate click fencing, unavailable route and readiness recheck.
The screenshots show both default-disabled and capability-supplied modes;
the latter is not a promise of an actual campus scene. Full game browser
checks are updated to select Future City before paying the existing fare;
they still need to run on the final integrated candidate.
