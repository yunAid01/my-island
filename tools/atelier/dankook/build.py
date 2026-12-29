"""campus.json -> Blender scene -> dankook.blend / dankook.glb / stills.

python3 tools/atelier/dankook/build.py [--render name…] ; node tools/atelier/dankook/view.mjs     (pip install bpy==5.3.1 shapely numpy pillow)
"""
import json, math, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy
from shapely.ops import unary_union
from shapely.geometry import LineString, Point, Polygon
import clash, facade, lakes, landmarks, library, museum, parking, planting, porch, props, roads, stairway, street, student, terrain, warmth
from trees import tree
from bears import bears
from buildings import building
from forecourt import forecourt
from ground import Ground
from paint import AXIS, paint, turf, width
from shapes import Kit, ccw
from ways import settle

OUT = HERE.parents[2] / '.local-only/dankook'
OUT.mkdir(parents=True, exist_ok=True)
data = json.loads((HERE / 'campus.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

warmth.settle(); land = Ground(data)
settle(data, land.campus)
quay = landmarks.quay(land); data['ways'].append({'kind': 'service', 'line': [[-206, 353], list(quay[0])]})
scene['sea'] = land.sea
facade.SILLS = True; porch.know(data); facade.GROUND = land.at                    # windows ask this before they open: none may look into soil
for i, b in enumerate(data['buildings']):
    building(b, i)
solid = clash.trees(scene); clash.windows(solid, None, True); clash.trim(data, land, solid)
paint(land, data, OUT / 'ground.jpg'); coast = terrain.coast(land, OUT / 'coast.jpg')
for name in ('ground.jpg', 'coast.jpg'): warmth.picture(OUT / name)
terrain.mesh(land, OUT / 'ground.jpg', coast)
props.stairs(data, land).bake('campus-stairs')
roads.roads(land, data, width, [land.stair.buffer(8), Point(-175.6, 320).buffer(9), parking.apron(data), *parking.lots(data)], LineString(AXIS.coords[1:]))
for ring in data['ponds']:
    k, c = Kit(), Polygon(ring).centroid
    k.cap([tuple(p) for p in ring[:-1]], land.at(c.x, c.y) + .12, 'pond'); k.bake('waterfall-pond')


def put(source, x, y, z, turn=0, size=1, tilt=0):
    o = source if not source.get('used') else bpy.data.objects.new(source.name, source.data)
    if source.get('used'): bpy.context.collection.objects.link(o)
    source['used'] = 1
    o.location, o.rotation_euler, o.scale = (x, y, z), (-tilt, 0, turn), (size,) * 3


ways = [LineString(w['line']) for w in data['ways'] if w['kind'] in ('service', 'secondary')]
lamp, person, tall = props.lamp().bake('lamp'), props.figure().bake('statue'), street.lamp().bake('lamp-tall')
main = LineString(AXIS.coords[1:])
for s in data['spots']:
    x, y = s['at']; z = land.at(x, y)
    if s['kind'] == 'street_lamp' and main.distance(Point(x, y)) < 13: continue
    if s['kind'] == 'street_lamp':
        p = min(ways, key=lambda w: w.distance(Point(x, y))); q = p.interpolate(p.project(Point(x, y)))
        put(lamp, x, y, z, math.atan2(q.y - y, q.x - x) + math.pi / 2)
    elif s['name'] == '곰상': bears('bears', (x, y, z), math.radians(-135))
    elif s['kind'] == 'artwork': put(person, x, y, z, .8)

for side in (8.5, -8.5):
    for x, y, a in props.avenue(main, side, 32, 22 if side > 0 else 38): put(tall, x, y, land.at(x, y), a + (0 if side > 0 else math.pi))
street.markings(land, main).bake('road-signs')
put(street.clock().bake('street-clock'), *street.CLOCK, land.at(*street.CLOCK), math.radians(45))
field = next(Polygon(a['ring']) for a in data['areas'] if a['name'] == '대운동장'); street.goals(land, turf(field)[1]).bake('field-goals')
stairway.stream(land).bake('deulsaem-stream')
front, seats = Kit(), Kit(); pines = stairway.grand(front, land); front.bake('campus-grand-stair')
steps, books = Kit(), next(b for b in data['buildings'] if (b['name'] or '').endswith('중앙도서관')); library.stair(steps, books['ring'], books['z'], 52.6); steps.bake('campus-library-stair')
club = next(b for b in data['buildings'] if (b['name'] or '').startswith('혜당관')); club = ccw([tuple(p) for p in club['ring']]), club['z']; upper = Kit(); student.court(upper, *club); upper.bake('campus-student-court')
hall = next(b for b in data['buildings'] if (b['name'] or '').startswith('석주선')); paved = Kit(); museum.yard(paved, ccw([tuple(p) for p in hall['ring']]), hall['z']); paved.bake('campus-museum-yard')
yard = next(a for a in data['areas'] if a['name'] == '노천마당'); stairway.terraces(seats, yard, yard['z']); seats.bake('campus-terraces')
pier = Kit(); landmarks.pier(pier, land, *quay); pier.bake('campus-pier')
landmarks.waterfall(land, 214, 121, data['ponds'][0]).bake('waterfall')
# The symbol tower stands in the junction where Gaon-ro begins; the gate is 45 m further out.
turn = math.atan2(-49, 45.4) + math.pi / 2
o = landmarks.tower().bake('symbol-tower'); o.location, o.rotation_euler.z = (-175.6, 320, land.at(-175.6, 320)), turn + math.pi
o = landmarks.gate().bake('main-gate'); o.location, o.rotation_euler.z = (-206.2, 353, land.at(-206.2, 353)), turn + math.pi
plaza = Polygon(next(a['ring'] for a in data['areas'] if a['name'] == '분수광장')).centroid
put(props.fountain().bake('fountain'), plaza.x, plaza.y, land.at(plaza.x, plaza.y))

kinds = {k: tree(k, i + 1).bake('tree-' + k) for i, k in enumerate(('oak', 'deep', 'pine', 'ginkgo', 'cherry', 'maple', 'wood', 'wooddeep', 'woodpine', 'fir', 'shrub', 'tuft', 'topiary', 'azalea', 'hedge', 'redpine'))}
kinds.update({n: props.rock(i).bake('tree-' + n) for i, n in enumerate(('rock-a', 'rock-b'))})
lakes.build(land)
trees = props.forest(data, land) + props.boulders(land) + [('topiary', x, y, z, 1.5 - .06 * i, i * 2) for i, (x, y, z) in enumerate(pines)]
gaon = LineString(AXIS.coords[1:])
trees += planting.planted(data, land, gaon) + forecourt(data, land) + student.garden(*club) + porch.PLANTS
cars = [street.sedan(m).bake(m) for m in ('car-white', 'car-dark', 'car-silver', 'car-blue')]


def park(i, x, y, a):
    c, s = math.cos(a) * 2, math.sin(a) * 2
    if abs((land.at(x + c, y + s) + land.at(x - c, y - s)) / 2 - land.at(x, y)) > .08 or abs(land.at(x - s / 2.4, y + c / 2.4) - land.at(x + s / 2.4, y - c / 2.4)) > .16: return      # no car straddles a hump or side slope
    put(cars[(0, 1, 0, 2, 1, 0, 3)[i * 5 % 7]], x, y, (land.at(x + c, y + s) + land.at(x - c, y - s)) / 2, a + math.pi / 2, tilt=math.atan2(land.at(x + c, y + s) - land.at(x - c, y - s), 4))


signs, parked, count = parking.bays(data, land); signs.bake('parking-bays'); print('parking bays', count, 'cars', len(parked))
for i, p in enumerate(parked): park(i, *p)
cross = unary_union([LineString([gaon.interpolate(a - 3), gaon.interpolate(a + 7)]).buffer(9, cap_style='flat') for a in roads.ZEBRA + street.HUMPS] + [LineString(w['line']).buffer(6) for w in data['ways'] if w['kind'] == 'service' and LineString(w['line']).distance(gaon) < 1 and not LineString(w['line']).within(gaon.buffer(6))])
for side in (6.4, -6.4):
    for i, (x, y, a) in enumerate(props.avenue(gaon, side, 6.1, 30)):
        if i * 7 % 10 < 7 and not cross.contains(Point(x, y)): park(i, x, y, a)
for kind, x, y, z, size, turn in trees:
    if math.dist((x, y), street.CLOCK) > 5 and not lakes.taken(x, y): put(kinds[kind], x, y, z, turn, size)

for o in scene.objects: o['name'] = o.name       # three.js cleans node names; the viewer reads this copy
bpy.context.view_layer.update()
unique = sum(len(p.vertices) - 2 for m in {o.data for o in scene.objects} for p in m.polygons)
print('objects', len(scene.objects), 'trees', len(trees), 'unique triangles', unique, 'relief', round(float(land.h.max()), 1), 'm')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'dankook.blend'), compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT / 'dankook.glb'), export_format='GLB', export_image_format='AUTO', export_yup=True, export_texcoords=True, export_extras=True)
if '--render' in sys.argv:
    from shots import shoot
    shoot(land, OUT, sys.argv[sys.argv.index('--render') + 1:])
