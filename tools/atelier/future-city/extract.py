"""Real survey data round Jukjeon Station -> city.json (metres, x east, y north, z up).

pip install pyarrow shapely numpy pillow
python3 tools/atelier/future-city/extract.py        # caches downloads in .local-only/fc-geo
python3 tools/atelier/future-city/extract.py east   # the ground along bus 24 up to the high school -> east.json
Sources: Overture Maps 2026-12-16.0 (OpenStreetMap, ODbL) and AWS Terrain Tiles. Shop and brand names are not kept.
"""
import io, json, math, os, sys, urllib.request
from pathlib import Path
import numpy as np
import shapely
from PIL import Image
from shapely import from_wkb
from shapely.geometry import LineString, Polygon, mapping, shape

HERE = Path(__file__).resolve().parent
GEO = HERE.parents[2] / '.local-only/fc-geo'
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0'
BOX = (127.0985, 37.3095, 127.1325, 37.3345)
LAT0, LON0 = 37.3245, 127.1075                       # Jukjeon Station
KY, KX = 111320 * .9972, 111320 * math.cos(math.radians(LAT0)) * 1.0011
THEMES = {'building': 'buildings', 'segment': 'transportation', 'land_use': 'base', 'water': 'base', 'infrastructure': 'base'}
STEP = 20
# The island: motorway edge, sports park, station, rail yard, stream, cafe street and the hill park.
SHORE = [(-430, -330), (-432, -150), (-470, -110), (-482, -30), (-440, 20), (-428, 120), (-430, 560), (-425, 650), (-300, 690), (-100, 705), (80, 700), (180, 672), (290, 655), (350, 545),
         (400, 425), (432, 300), (448, 160), (470, 60), (545, 10), (565, -100), (548, -220), (590, -262), (735, -270), (800, -390), (798, -540), (720, -655), (560, -680), (440, -632), (380, -606), (260, -630), (130, -680), (60, -765),
         (-80, -775), (-160, -700), (-200, -640), (-290, -640), (-330, -700), (-420, -680), (-440, -560)]
# Added later: both sides of Jukjeon-ro from the cafe street to the high school, with the wooded ridge south of it.
EAST = [(505, -238), (560, -238), (585, -112), (700, -112), (800, -108), (880, -84), (955, -48), (1066, 24), (1112, 60), (1092, 120), (1096, 190), (1150, 250), (1262, 240), (1300, 216), (1345, 197), (1405, 192), (1452, 150), (1486, 92), (1548, 36), (1566, -50),
        (1564, -140), (1545, -230), (1515, -290), (1530, -400), (1470, -540), (1340, -650), (1240, -760), (1100, -815), (950, -822), (870, -800), (800, -730), (700, -705), (505, -665)]


def download(kind):
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', proxy_options=os.environ.get('HTTPS_PROXY') or None)
    data = ds.dataset(f'{RELEASE}/theme={THEMES[kind]}/type={kind}/', filesystem=s3, format='parquet')
    box = lambda k: pc.field('bbox', k)
    near = (box('xmin') < BOX[2]) & (box('xmax') > BOX[0]) & (box('ymin') < BOX[3]) & (box('ymax') > BOX[1])
    rows = data.to_table(filter=near).to_pylist()
    GEO.mkdir(parents=True, exist_ok=True)
    feats = [{'type': 'Feature', 'geometry': mapping(from_wkb(r.pop('geometry'))), 'properties': r} for r in rows]
    (GEO / f'{kind}.json').write_text(json.dumps({'features': feats}, default=str, ensure_ascii=False))


def load(kind):
    if not (GEO / f'{kind}.json').exists(): download(kind)
    to = lambda a: np.stack(((a[:, 0] - LON0) * KX, (a[:, 1] - LAT0) * KY), 1)
    for f in json.loads((GEO / f'{kind}.json').read_text())['features']:
        p = f['properties']
        yield (p.get('names') or {}).get('primary'), p, shapely.transform(shape(f['geometry']), to)


tiles = {}


def height(x, y, zoom=14):
    lon, lat, n = x / KX + LON0, math.radians(y / KY + LAT0), 2 ** zoom * 256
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


ring = lambda line: [[round(float(a), 2), round(float(b), 2)] for a, b, *_ in line.coords]
parts = lambda g: list(getattr(g, 'geoms', [g]))


def flags(p, key):
    """Values of road_flags / rail_flags that hold somewhere on the segment."""
    return sorted({v for rule in p.get(key) or [] for v in rule.get('values') or []})


def outline(name, p, g):
    return {'home': bool(name and name[:-1].isdigit() and name.endswith('동')), 'floors': p.get('num_floors'), 'high': p.get('height'), 'kind': p.get('class'), 'ring': ring(g.simplify(.4).exterior)[:-1]}


def east():
    zone, seen, buildings, ways = Polygon(EAST), [], [], []
    for name, p, g in load('building'):
        if g.geom_type != 'Polygon' or not zone.contains(g.centroid) or g.area < 45 or p.get('is_underground') or any(g.intersection(o).area > g.area * .4 for o in seen): continue
        seen.append(g); buildings.append(outline(name, p, g))
    for _, p, g in load('segment'):
        for line in parts(g.intersection(zone)):
            if p['subtype'] != 'rail' and line.geom_type == 'LineString' and line.length > 3: ways.append({'kind': p.get('class'), 'line': ring(line.simplify(.15)), 'flags': flags(p, 'road_flags'), 'level': max([r.get('value') or 0 for r in p.get('level_rules') or []] or [0])})
    (HERE / 'east.json').write_text(json.dumps({'zone': EAST, 'buildings': buildings, 'ways': ways}, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(buildings), 'buildings', len(ways), 'ways')


def main():
    isle, buildings, seen = Polygon(SHORE), [], []
    for name, p, g in load('building'):
        if g.geom_type != 'Polygon' or not isle.contains(g.centroid) or g.area < 45 or p.get('is_underground'): continue
        if any(g.intersection(o).area > g.area * .4 for o in seen): continue
        seen.append(g); buildings.append(outline(name, p, g))
    ways, rails = [], []
    for name, p, g in load('segment'):
        rail = p['subtype'] == 'rail'
        for line in parts(g.intersection(isle.buffer(40))):
            if line.geom_type != 'LineString' or line.length < 3: continue
            row = {'kind': p.get('class'), 'line': ring(line.simplify(.15)), 'flags': flags(p, 'rail_flags' if rail else 'road_flags'),
                   'level': max([r.get('value') or 0 for r in p.get('level_rules') or []] or [0])}
            (rails if rail else ways).append(row)
    areas = [{'kind': p.get('class'), 'ring': ring(q.exterior)} for _, p, g in load('land_use') for q in parts(g)
             if q.geom_type == 'Polygon' and isle.intersects(q) and p.get('class') in ('park', 'pitch', 'track', 'railway', 'playground', 'school', 'retail')]
    water = [ring(q.exterior) for _, p, g in load('water') for q in parts(g.intersection(isle.buffer(260))) if q.geom_type == 'Polygon' and q.area > 150]
    x0, y0, x1, y1 = -460, -700, 560, 680
    rows = [[round(float(height(x, y)), 1) for x in range(x0, x1 + 1, STEP)] for y in range(y0, y1 + 1, STEP)]
    out = {'origin': [LAT0, LON0], 'shore': SHORE, 'buildings': buildings, 'ways': ways, 'rails': rails, 'areas': areas, 'water': water,
           'ground': {'x0': x0, 'y0': y0, 'step': STEP, 'rows': rows}}
    (HERE / 'city.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(buildings), 'buildings', len(ways), 'ways', len(rails), 'rails', len(areas), 'areas', len(water), 'water', (HERE / 'city.json').stat().st_size, 'bytes')


if __name__ == '__main__': east() if 'east' in sys.argv else main()
