"""Real survey data -> campus.json (metres, x east, y north, z up).

pip install pyarrow shapely numpy pillow
python3 tools/atelier/dankook/extract.py            # reads .local-only/geo, downloads what is missing
Sources: Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL) and AWS Terrain Tiles.
"""
import io, json, math, os, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
from shapely import from_wkb
from shapely.geometry import mapping, shape
from shapely.ops import transform

HERE = Path(__file__).resolve().parent
GEO = HERE.parents[2] / '.local-only/geo'
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0'
BOX = (127.117, 37.313, 127.136, 37.331)
LAT0, LON0 = 37.3200, 127.1282
KY = 111320 * .9972
KX = 111320 * math.cos(math.radians(LAT0)) * 1.0011
THEMES = {'building': 'buildings', 'segment': 'transportation', 'land_use': 'base', 'water': 'base', 'infrastructure': 'base'}
GRID = 10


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
    if not (GEO / f'{kind}.json').exists():
        download(kind)
    out = []
    for f in json.loads((GEO / f'{kind}.json').read_text())['features']:
        p = f['properties']
        out.append(((p.get('names') or {}).get('primary'), p, transform(local, shape(f['geometry']))))
    return out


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
    lands = load('land_use')
    campus = next(g for n, p, g in lands if p.get('class') == 'university')
    around = campus.buffer(45)
    buildings, seen = [], []
    for name, p, g in load('building'):
        if g.geom_type != 'Polygon' or not campus.contains(g.centroid) or g.area < 60:
            continue
        if any(g.intersection(o).area > g.area * .5 for o in seen):   # same footprint mapped twice
            continue
        seen.append(g)
        buildings.append({'name': name, 'floors': p.get('num_floors'), 'kind': p.get('class'), 'ring': ring(g.simplify(.3).exterior)[:-1]})
    areas = [{'name': n, 'kind': p.get('class'), 'ring': ring(g.exterior)} for n, p, g in lands
             if g.geom_type == 'Polygon' and p.get('class') in ('plaza', 'pedestrian', 'pitch', 'park', 'cemetery') and campus.intersects(g)]
    ponds = [ring(g.exterior) for _, p, g in load('water') if g.geom_type == 'Polygon' and campus.contains(g.centroid)]
    ways = []
    for name, p, g in load('segment'):
        cut = g.intersection(around)
        for line in getattr(cut, 'geoms', [cut]):
            if line.geom_type == 'LineString' and line.length > 2:
                ways.append({'kind': p.get('class'), 'line': ring(line)})
    spots = []
    for name, p, g in load('infrastructure'):
        if p.get('class') in ('street_lamp', 'artwork', 'bus_stop') and campus.contains(g.centroid):
            spots.append({'kind': p['class'], 'name': name, 'at': ring(g.centroid)[0]})
    marks = [(p.get('class'), g) for _, p, g in load('infrastructure') if p.get('class') in ('parking', 'crossing', 'lift_gate') and campus.buffer(5).contains(g.centroid)]
    parking = [ring(g.simplify(.2).exterior)[:-1] for c, g in marks if c == 'parking' and g.geom_type == 'Polygon' and not any(g.intersection(b).area > g.area * .5 for b in seen)]
    crossings = [ring(g)[0] if g.geom_type == 'Point' else ring(g.interpolate(.5, True))[0] for c, g in marks if c == 'crossing' and g.geom_type in ('Point', 'LineString')]
    gates = [ring(g.centroid)[0] for c, g in marks if c == 'lift_gate']
    x0, y0, x1, y1 = [round(v / GRID) * GRID + s * GRID for v, s in zip(around.bounds, (-2, -2, 2, 2))]
    rows = [[round(float(height(x, y)), 1) for x in range(int(x0), int(x1) + 1, GRID)] for y in range(int(y0), int(y1) + 1, GRID)]
    out = {'origin': [LAT0, LON0], 'campus': ring(campus.exterior), 'buildings': buildings, 'areas': areas, 'ponds': ponds,
           'ways': ways, 'spots': spots, 'parking': parking, 'crossings': crossings, 'gates': gates, 'ground': {'x0': x0, 'y0': y0, 'step': GRID, 'rows': rows}}
    (HERE / 'campus.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(buildings), 'buildings', len(ways), 'ways', len(spots), 'spots', (HERE / 'campus.json').stat().st_size, 'bytes')


main()
