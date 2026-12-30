# Continuous island size enlargement (local draft)

Supersedes the detached cooperative-parcel concept. The request is simply
larger existing external islands. Original core generation and horizontal
scale stay unchanged: no relocated homes, NPCs, trees, roads, quest markers,
bridges, waterfalls or ports. The land mesh now preserves the entire old
32-unit lattice, adding a coarser outer grid. Coastal land extends outward
from the actual old outer shoreline, not inward into rivers/lakes/volcanic
craters. Deep island extends the same underwater floor; the sky island
retains five original shelf meshes and extends their rim outward, away from
existing bridge and waterfall openings.

The original ground function remains unchanged so seeded props and old sites
retain the same inputs. Actual manual/automatic walking, saved resume checks,
the terrain mesh and map use the new outer ground fallback. Existing sea and
region palettes are retained.

Measured with the actual seed-0 walkingGround/old ground functions at .23
terrain units: lava 2.013x, sky 1.805x, ice 2.141x, Amazon 2.155x, deep 2.003x,
desert 2.160x, squirrel 2.039x, moon 2.003x; zero old walkable sampled
positions changed. A separate .35 grid test checks 8-neighbor connectivity;
fewer than 0.1% of points may be isolated due to the coarse sample. Do not
claim exact continuous geometry proof for every shoreline or seed.

Actual sample-based PNG overview (local only) is in
.local-only/expansion/contiguous-expansion-overview.png, not a rendered game
screenshot. No production or staging change. Before release: full typecheck,
regenerate account/server movement bundle and reverify position bounds,
triangle-level terrain contacts and camera/LOD, validate actual PC/mobile
game screenshots and every seed. Other systems that still call original
ground (building/farming/vehicle collision) require future explicit adaptation
before being enabled on the outer coastline; this draft is walkable only.