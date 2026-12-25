# Local wood material pilot (not a production asset)

This deliberately small experiment uses the existing Blender → Three.js path,
not a new engine, a downloaded plugin or a GLB loader. It does **not** modify
the authenticated game bundle, live material, collision or deployment.

From the repository root on Windows (adjust the installed Blender path if
necessary):

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' -b --factory-startup --python tools/atelier/wood-material-pilot.py
$env:CHROMIUM_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node tools/wood-material-review.mjs
```

The Blender file creates an elongated noise/ramp emission bake, a 128×128
grayscale sRGB albedo multiplier with no external image. In Three, the same
texture is shared by the eight horizontal log courses of an existing ice
dwelling. Color-space is sRGB, existing roughness stays unchanged; normal, AO,
ORM and GLB are intentionally omitted. The shape, UVs, other materials,
camera, lighting and shadow configuration are identical. Test images and
metrics remain under the ignored `.local-only/material-pilot/` directory.

## Local sample

Blender 5.3.1, Windows Edge software-capable WebGL: 9,779 byte PNG, 44 draw
calls and 11,944 triangles both before and after at both viewport sizes. One
128×128 RGBA texture is nominally 65,536 bytes at its base level, about
87,380 bytes with full mipmaps; these are theoretical uncompressed storage
sizes, not measured VRAM. Five alternating, warmed samples of
`render()+gl.finish()` gave medians 1.4→1.7 ms (720×520) and 1.7→1.5 ms
(390×844). This is a device/load-dependent software rendering proxy, not
a real mobile/desktop FPS claim.

The wood fibers are visible in the desktop close view and remain subtle at
the narrow view. They are an inexpensive *local* stylistic option only.
Avoid applying this UV texture uniformly to vertical trim, curved objects
or end grain. Before adopting, verify grain direction/material boundaries,
repetition/seams, representative in-game cameras at each lighting time,
and sustained low-tier device frame time. The sample alone does not justify
automatic scene-wide PBR promotion.
