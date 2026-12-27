# Peaceful campus visual pilot

Standalone native Three.js scene inspired by the supplied campus reference
composition: white administration hall, uphill avenue, terraces, fountain,
entrance monument, academic blocks and wooded hills. Geometry is invented and
compressed, not a survey or navigation map. No reference photography is shipped.

The campus visit is a **local-only, offline free prototype**: the real station
destination picker enables it only at the station on loopback with no live
session. The home actor remains at the safe platform, and the separate campus
scene never writes world saves or city/player presence. Hosted admission keeps
the campus selection disabled. The imaginary future city's gameplay and
existing fare path are preserved. This visit is not yet multiplayer, and
does not depict a train ride or actual campus navigation/entry points.

Run from the repository, with installed Playwright Chromium:

```sh
node --experimental-strip-types --test tests/campus-visual-pilot.test.mjs
CHROMIUM_PATH=/path/to/headless_shell CAMPUS_SCREENSHOT_PREFIX=/tmp/campus node tools/pilots/campus-visual/check.mjs
```

The visual harness uses a local disposable HTTP server and no external assets.
It checks real WebGL rendering at desktop overview/street, sculpture close-up
and mobile viewport. The standalone walk harness checks keyboard/touch + return.
For the actual local offline build and separate destination regression:

```sh
node tools/build.mjs
CHROMIUM_PATH=/path/to/headless_shell node tools/pilots/campus-visual/check-walk.mjs
CHROMIUM_PATH=/path/to/headless_shell node tools/pilots/campus-visual/check-station.mjs
```

The station test uses synthetic local mileage, checks original city fares and
blocks external requests. It requires no real credentials or live profile.
Render counts are software-browser measurements, not physical-device FPS.

## Optional whole-campus conceptual massing

The overview-only harness uses a broad, fictional landscape arrangement with
public educational/civic/arts/athletics labels derived from the user's exterior
references. Fifteen additional clustered footprints have varied massing and
level foundations. Curved paths are sampled against the rendered terrain; they
are not navigation routes and do not reproduce actual campus access or floor
plans. This visual masterplan is not imported by the playable campus.

```sh
CAMPUS_MASTERPLAN_ONLY=1 CHROMIUM_PATH=/path/to/headless_shell node tools/pilots/campus-visual/check.mjs
```

The signature hall is an original native Blender mesh; regenerate the asset
without a paid tool from the edit-ready Python source:

```sh
blender -b -t 2 -noaudio -P tools/atelier/campus/hall.py -- src/render/campus-pilot/hall-data.ts
```

The integrated release compile defaults to the original station behavior.
Hosted preview/production always omits the campus adapter and geometry.
For the localhost-only station walk proof, first build the normal game
(`npm run build`), then run `node tools/pilots/campus-visual/check-station.mjs`.
Its temporary loopback server builds the explicit local campus variant in
memory; it does not change the production bundle budget or host configuration.
`node --test tests/campus-build-gate.test.mjs` checks default/hosted omission
and explicit local opt-in. Standalone visual/walking pilots remain available.
