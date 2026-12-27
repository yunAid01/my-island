"""Real survey data -> park.json (metres, x east, y north, z up). Same sources as ../dankook/extract.py.

pip install pyarrow shapely numpy pillow
python3 tools/atelier/kkuber-land/extract.py     # reads .local-only/geo-kkuber, downloads what is missing
Sources: Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL) and AWS Terrain Tiles. Business names in the data are not kept.
"""
import io, json, math, os, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
from shapely import from_wkb
from shapely.geometry import Polygon, mapping, shape
from shapely.ops import transform

HERE = Path(__file__).resolve().parent
GEO = HERE.parents[2] / '.local-only/geo-kkuber'
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0'
BOX = (127.188, 37.284, 127.216, 37.303)
LAT0, LON0 = 37.2935, 127.2020
KY = 111320 * .9972
KX = 111320 * math.cos(math.radians(LAT0)) * 1.0011
THEMES = {'building': 'buildings', 'segment': 'transportation', 'land': 'base', 'water': 'base', 'infrastructure': 'base'}
GRID = 12
# The island: our own line drawn round the park, its entrance court, the hill garden and the water park.
OUTLINE = [(-480, -360), (-430, -490), (-250, -470), (-90, -505), (60, -500), (230, -520), (400, -505), (560, -400), (700, -395), (800, -330), (780, -230),
           (640, -150), (480, -110), (380, -60), (345, 60), (350, 140), (300, 240), (230, 280), (130, 300), (110, 420), (60, 570), (-80, 620), (-220, 600),
           (-290, 440), (-300, 250), (-330, 160), (-440, 110), (-470, 0), (-430, -90), (-450, -200)]


def download(kind):
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', proxy_options=os.environ.get('HTTPS_PROXY') or None)
    data = ds.dataset(f'{RELEASE}/theme={THEMES[kind]}/type={kind}/', filesystem=s3, format='parquet')
    box = lambda k: pc.field('bbox', k)
    near = (box('xmin') < BOX[2]) & (box('xmax') > BOX[0]) & (box('ymin') < BOX[3]) & (box('ymax') > BOX[1])
    rows = data.to_table(filter=near).to_pylist()
    feats = [{'type': 'Feature', 'geometry': mapping(from_wkb(r.pop('geometry'))), 'properties': r} for r in rows]
    GEO.mkdir(parents=True, exist_ok=True)
    (GEO / f'{kind}.json').write_text(json.dumps({'features': feats}, default=str, ensure_ascii=False))


def load(kind):
    if not (GEO / f'{kind}.json').exists(): download(kind)
    for f in json.loads((GEO / f'{kind}.json').read_text())['features']:
        yield f['properties'], transform(local, shape(f['geometry']))


def local(x, y, z=None):
    return (np.asarray(x) - LON0) * KX, (np.asarray(y) - LAT0) * KY


tiles = {}


def height(x, y, zoom=15):
    lon, lat = x / KX + LON0, math.radians(y / KY + LAT0)
    n = 2 ** zoom * 256
    px, py = (lon + 180) / 360 * n - .5, (1 - math.asinh(math.tan(lat)) / math.pi) / 2 * n - .5
    i, j = int(px), int(py)

    def at(a, b):
        key = a // 256, b // 256
        if key not in tiles:
            url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{key[0]}/{key[1]}.png'
            c = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(url).read())).convert('RGB')).astype(float)
            tiles[key] = c[..., 0] * 256 + c[..., 1] + c[..., 2] / 256 - 32768
        return tiles[key][b % 256, a % 256]
    u, v = px - i, py - j
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v


def ring(line):
    return [[round(float(a), 2), round(float(b), 2)] for a, b, *_ in line.coords]


def main():
    isle = Polygon(OUTLINE).buffer(-30).buffer(60).buffer(-30)
    buildings, ways, rides, ponds, woods, trees = [], [], [], [], [], []
    for p, g in load('building'):
        g = max(getattr(g, 'geoms', [g]), key=lambda s: s.area)
        if isle.contains(g.centroid) and g.area > 25:
            buildings.append(ring(g.simplify(.3).exterior)[:-1])
    buildings.sort(key=lambda r: (round(Polygon(r).centroid.x), round(Polygon(r).centroid.y)))
    for p, g in load('segment'):
        cut = g.intersection(isle)
        for line in getattr(cut, 'geoms', [cut]):
            if line.geom_type == 'LineString' and line.length > 2: ways.append({'kind': p.get('class'), 'line': ring(line)})
    for p, g in load('infrastructure'):
        if p.get('class') in ('roller_coaster', 'cable_car') and isle.contains(g.centroid): rides.append({'kind': p['class'], 'line': ring(g)})
    for p, g in load('water'):
        if g.geom_type == 'Polygon' and isle.contains(g.centroid): ponds.append(ring(g.exterior))
    for p, g in load('land'):
        if p.get('class') in ('wood', 'forest') and g.intersects(isle): woods += [ring(q.exterior) for q in getattr(g, 'geoms', [g])]
        if p.get('class') == 'tree' and isle.contains(g): trees.append(ring(g)[0])
    x0, y0, x1, y1 = [round(v / GRID) * GRID + s * GRID for v, s in zip(isle.bounds, (-1, -1, 1, 1))]
    rows = [[round(float(height(x, y)), 1) for x in range(int(x0), int(x1) + 1, GRID)] for y in range(int(y0), int(y1) + 1, GRID)]
    out = {'origin': [LAT0, LON0], 'isle': ring(isle.exterior), 'buildings': buildings, 'ways': ways, 'rides': rides, 'ponds': ponds, 'woods': woods, 'trees': trees,
           'ground': {'x0': x0, 'y0': y0, 'step': GRID, 'rows': rows}}
    (HERE / 'park.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print({k: len(v) for k, v in out.items()}, (HERE / 'park.json').stat().st_size, 'bytes')


main()
