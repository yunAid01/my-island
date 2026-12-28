"""Where the animals may walk: open ground in the animal quarter, clear of paths, buildings, ponds and rocks. -> viewer/yards.js

python3 tools/atelier/kkuber-land/yards.py      (needs shapely and numpy, not Blender; run again when park.json changes)
"""
import base64, json
from pathlib import Path
import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
X0, Y0, NX, NY, STEP = 40, -420, 360, 205, 2                  # park.json metres: x east, y north
ROCKS = ((560, -262, 3.4), (612, -296, 3), (505, -318, 3.2), (386, -300, 2.6), (436, -318, 2.8), (330, -300, 2.4), (690, -300, 3.2), (640, -340, 3))      # valley.py's kopjes

data = json.loads((HERE / 'park.json').read_text())
ponds = unary_union([Polygon(r) for r in data['ponds']])
shut = unary_union([Polygon(b).buffer(2.2) for b in data['buildings']] + [LineString(w['line']).buffer(5.3) for w in data['ways']] + [ponds.buffer(.8)] + [Point(x, y).buffer(s * 1.9) for x, y, s in ROCKS])
points = shapely.points(*np.meshgrid(X0 + np.arange(NX) * STEP, Y0 + np.arange(NY) * STEP))
land = shapely.contains(Polygon(data['isle']).buffer(-9), points) & ~shapely.contains(shut, points)
shallow = shapely.contains(ponds, points) & (shapely.distance(ponds.boundary, points) < 2.6)
pack = lambda grid: base64.b64encode(np.packbits(grid.ravel()).tobytes()).decode()
(HERE / 'viewer/yards.js').write_text(f"""// Made by ../yards.py. One bit for each {STEP} m square: open grass, and pond edges shallow enough to wade in.
export const yards = {{ x: {X0}, y: {Y0}, wide: {NX}, high: {NY}, step: {STEP}, land: '{pack(land)}', shallow: '{pack(shallow)}' }};
""")
print('open', int(land.sum()) * STEP ** 2, 'm2, shallow', int(shallow.sum()) * STEP ** 2, 'm2')
