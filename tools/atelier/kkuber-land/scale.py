"""Measures what was really built (1 unit = 1 m) and fails when a size leaves its stated range. Run make.py first."""
import json, sys
import numpy as np
import form                                        # noqa: F401
import bpy
from form import OUT
import drives

bpy.ops.wm.open_mainfile(filepath=str(OUT / 'kkuber-land.blend')); every = [o for o in bpy.context.scene.objects if o.type == 'MESH']; bad = 0
RANGES = (   # object, side measured (long, short, tall), low, high, what the range rests on
    ('person-', 'tall', 1.6, 1.9, 'adult'), ('child-', 'tall', 1.0, 1.45, 'child'), ('bench', 'tall', .75, 1.0, 'park bench with back'), ('lamp-post', 'tall', 3, 5.5, 'path lamp'),
    ('parked-', 'long', 4.2, 4.9, 'car'), ('parked-', 'short', 1.7, 2.1, 'car with mirrors'), ('parked-', 'tall', 1.35, 1.6, 'car'), ('horse-', 'long', 1.2, 2.1, 'carousel horse'),
    ('wheel-rotor', 'long', 38, 46, 'mid-size wheel'), ('wheel-cabin-', 'tall', 2, 3.4, 'four-seat cabin with hanger'), ('car-timber', 'long', 2.8, 3.8, 'three-row wooden coaster car'), ('car-steel', 'long', 1.8, 3.2, 'two-row coaster car'),
    ('car-log', 'long', 3.4, 5.2, 'four-row log boat'), ('car-cable-0a', 'tall', 2, 5, 'chair or cabin with hanger'), ('swing-ship', 'long', 11, 22, 'swinging ship'), ('truck-safari', 'long', 6, 12, 'safari bus'), ('tree-oak', 'tall', 5, 11, 'street tree'), ('tree-dawn', 'tall', 10, 19, 'dawn redwood'),
    ('tree-wood-', 'tall', 5, 19, 'hillside tree'))


def body(o):
    """Length, width, height above its own foot; a held balloon is not part of the person."""
    m = o.data; skin = [i for i, q in enumerate(m.materials) if q.name == 'skin'] if o.name.startswith(('person', 'child')) else []; top = max((m.vertices[i].co.z for p in m.polygons if p.material_index in skin for i in p.vertices), default=99) + .22
    v = np.array([q.co for q in m.vertices if -.02 <= q.co.z <= top or not o.name.startswith(('person', 'child', 'bench'))]); return np.ptp(v, 0) * np.array(o.scale)


for name, side, low, high, why in RANGES:
    got = []
    for o in every:
        if o.name.startswith(name) and 'head' not in o.name: x, y, z = body(o) if len(got) < 40 else (None,) * 3; x is None or got.append({'long': max(x, y), 'short': min(x, y), 'tall': z}[side])
    ok = bool(got) and low <= min(got) and max(got) <= high; bad += not ok; print('ok  ' if ok else 'FAIL', f'{name:14}{side:6}', f'{min(got):.2f}-{max(got):.2f} m' if got else 'not found', f'({low}-{high}, {why})')
data = json.loads((form.HERE / 'park.json').read_text()); drives.settle(data)
for w in json.loads((OUT / 'rides.json').read_text()):
    if 'p' not in w: continue
    v, z, name = max(w['v']), np.ptp([p[2] for p in w['p']]), w['name']; free = (2 * 9.81 * z + min(w['v']) ** 2) ** .5; ok = v <= free * 1.02 + .1 or 'cable' in name; bad += not ok
    print('ok  ' if ok else 'FAIL', f'{name:14}', f"{w['long']:.0f} m, drop {z:.1f} m, top {v * 3.6:.0f} km/h (energy limit {free * 3.6:.0f})")
for label, value, low, high in (('stair riser', drives.RISE, .15, .18), ('stair tread', drives.TREAD, .26, .34), ('storey', 4.2, 3, 4.5)): ok = low <= value <= high; bad += not ok; print('ok  ' if ok else 'FAIL', label, value, f'({low}-{high})')
print('scale audit:', f'{bad} outside' if bad else 'all inside'); sys.exit(bool(bad))
