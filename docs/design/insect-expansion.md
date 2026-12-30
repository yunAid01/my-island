# Insect expansion local prototype (#64)

The original six ids 0–5 are unchanged. IDs 6–23 add 18 original fictional
island specimens: butterflies, cicadas, stag/rhinoceros/jewel beetles, moths,
grasshoppers, dragonflies, fireflies. All nine island regions now have at least
one species. New catches use each real region and seed, the shared KST game
clock/weather, seasonal daytime/nighttime windows, and deterministic 30-minute
rarity windows. Legacy specimens keep the original behavior.

- The app uses the context to locate a reachable habitat, render a lazy model
  and validate a net catch. Ground-crawling beetles and jumping grasshoppers
  use the sampled terrain, not a floating generic flight.
- Original individual vertex-colored body, wing, eye, antenna, leg, jaw,
  horn and vein geometry is shared/cached for the field, net and gallery.
  The gallery groups additional donated models within its existing six
  family habitats, without relocating current stands, NPCs or original signs.
- The catalog provides time/weather/season hints. Existing six photography
  tiles are preserved. New entries use explicitly labeled family icons until
  their own 3D thumbnails are rendered and the atlas rebuilt.
- Legacy six-slot saves are accepted and padded to the new 24 slots on catch.
  Profile conservation checks accept only complete six- or 24-slot arrays,
  reject duplicate donations, and validate the existing total balance.

This is not ready for deployment. Generated server bundles that embed the
old six-slot validator or peer pose rules must be regenerated and checked
before joining another update (especially tools/farm-runtime.mjs, and
account-ground-runtime.mjs if applicable). No production or preview database
was touched. Cooperative editing, shared authoritative exhibition state,
cross-device net collision fairness, 24-species atlas and all-seed path route
verification remain future work. Focused code tests passed; actual browser
visual inspection and full typecheck are deferred.