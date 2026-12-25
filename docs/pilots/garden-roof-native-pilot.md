# Garden roof native-palette pilot (one static asset)

This alternative preserves the original Blender roof design of the independent GLB pilot, but does not include GLTFLoader, a Meshopt decoder, network asset loading or another runtime package. It uses the existing binary-mesh zlib decoder. The custom payload stores quantized positions (1/4096 unit), signed normals, six color/roughness/metalness swatches, and indices. A delta byte-plane layout helps zlib compress adjacent vertices and triangle indices. One cached geometry and a MeshStandardMaterial use the six PBR swatches via vertex attributes, with vertices split on material boundaries. The old procedural roof remains the data-decoding fallback. The world bounds, columns, path, interaction and save IDs are unchanged.

## Reproduction

```sh
blender -b --python tools/atelier/park-roof-glb.py -- .local-only/garden-roof-raw.glb
node tools/atelier/pack-native-park-roof.mjs .local-only/garden-roof-raw.glb
```

Use Blender 5.3.1 and installed project Three.js dev dependencies. The packer imports GLTFLoader only at authoring time; it is not imported by the game's rendering runtime. The raw GLB is not needed when launching the game. No package, server or paid service changes.

## Measured comparison (local Chromium SwiftShader, identical camera and pose)

| Metric | Previous Meshopt GLB pilot | Native pilot |
| --- | ---: | ---: |
| Encoded asset bytes before base64 | 65,792 | 17,952 |
| Raw Blender GLB bytes | 230,196 | 230,196 |
| Roof triangles | 10,120 | 10,120 |
| Total PC look-out render calls | 173 | 166 |
| Total phone look-out render calls | 77 | 70 |
| Minified game bundle bytes | 3,718,738 | 3,571,995 |

The original pre-pilot game bundle was 3,546,090 bytes (native +0.73%; GLB +4.87%). Native compressed payload reduction is 72.71% relative to the GLB pilot and 92.20% relative to raw Blender GLB. No triangle simplification. The native mesh contains 6,423 vertices and six PBR swatches; maximum extent deviations are less than 0.00013 units. Native decode/mesh creation took 3.8 ms at 1280×720 and 3.6 ms at 390×844; previous GLB initialization including scheduling took 337–604 ms and is not a like-for-like isolated decode benchmark.

Same-camera image comparison: mean maximum-channel pixel difference 0.0314 and 0.0327 out of 255. Only 201/921,600 desktop and 80/329,160 mobile pixels had a difference over 8/255. The entire screen is compared, not only roof pixels. All 157 auto-walk simulation frames stayed on clear land (max stride 0.7000000000000067). Geometry comparison assertions passed, including identical total scene triangles. Run `node tools/park-roof-native-check.mjs PATH_TO_PREVIOUS_OPTIMIZED_GLTF` with the previous GLB pilot artifact for before/after shots. This is one tested asset, not a general frame-rate, battery-life or electricity guarantee.