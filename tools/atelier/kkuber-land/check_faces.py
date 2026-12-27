"""Every primitive must face outwards (three.js culls back faces): signed volume has to be positive."""
import numpy as np
from form import Kit, beam, dome, gable, lathe, tube
from mass import Frame
from track import Track, lattice


def volume(k):
    v, total = [np.array(p, float) for p in k.verts], 0
    for f in k.faces:
        for i in range(1, len(f) - 1): total += v[f[0]] @ np.cross(v[f[i]], v[f[i + 1]]) / 6
    return total


def check(name, draw):
    k = Kit(); draw(k); got = volume(k); print(f'{name:9s}{got:9.3f}', 'ok' if got > 0 else 'INSIDE OUT'); return got > 0


ring = Track([(20 * np.cos(a), 20 * np.sin(a), 3 + np.sin(a)) for a in np.linspace(0, 6.28, 40, endpoint=False)], 2.)
f = Frame((3, 2), (9, 4))
ok = [check('beam', lambda k: beam(k, (1, 2, 3), (4, 3, 7), .5, .4, 'timber', True)), check('upright', lambda k: beam(k, (1, 2, 3), (1, 2, 7), .5, .4, 'timber', True)),
      check('lathe', lambda k: lathe(k, 5, 5, 1, [(0, 0), (2, 0), (1, 3), (0, 3)], 'timber')), check('dome', lambda k: (dome(k, 5, 5, 0, 2, 2, 'timber'), k.cap([(5 + 2 * np.cos(a), 5 + 2 * np.sin(a)) for a in np.arange(20) / 20 * 6.2832], 0, 'timber', False))),
      check('tube', lambda k: tube(k, [(9 * np.cos(a), 9 * np.sin(a), 0) for a in np.arange(24) / 24 * 6.2832], .4, 'timber', closed=True)), check('bar', lambda k: ring.bar(k, .5, 0, .3, .2, 'timber')),
      check('gable u', lambda k: (gable(k, f, 0, 6, 0, 4, 0, 2, 'thatch', 'timber', .0, thick=0))), check('gable v', lambda k: (gable(k, f, 0, 6, 0, 4, 0, 2, 'thatch', 'timber', .0, 'v', thick=0))),
      check('lattice', lambda k: lattice(k, (0, 0, 0), (0, 0, 20), (1, 0, 2, 2), .2, 'timber')), check('box', lambda k: k.box(3, 3, 3, 1, 2, 3, 'timber', .4))]
raise SystemExit(0 if all(ok) else 1)
