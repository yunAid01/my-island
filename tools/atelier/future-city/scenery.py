"""Everything that stands on the plan, in building order: landmarks, homes, shops, parks, plants, small things, traffic."""
import json
import math
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import blocks, buses, cafe, culture, depot, flowerhill, fronts, furniture, future, homes, hub, life, mall, market, nature, parish, school, shops, sports, traffic, village, ward    # noqa: E401
import rail
import trains
from town import RAIL


def yard_trains(lines, put):
    cars = {'cab': trains.commuter(True).bake('train-commuter-cab'), 'mid': trains.commuter(False).bake('train-commuter-mid')}
    rows = [g for g in lines if g.bounds[1] < -600 and g.length > 170 and all(g.distance(m) > 3.4 for m in rail.MAIN)]
    for i, g in enumerate(rows):
        g = g if g.coords[0][1] < g.coords[-1][1] else g.reverse(); n = min(6 + i % 3, int((g.length - 60) / 20.2))
        if i % 3 == 1: continue
        for j in range(n):
            a, b = g.interpolate(8 + i % 4 * 6 + j * 20.2), g.interpolate(8 + i % 4 * 6 + j * 20.2 + 19.6)
            put(cars['cab' if j in (0, n - 1) else 'mid'], (a.x + b.x) / 2, (a.y + b.y) / 2, RAIL, math.atan2(b.y - a.y, b.x - a.x) + (math.pi if j == 0 else 0))


def everything(town, land, lines, put, say, scene):
    b = town.buildings; yard_trains(lines, put); white = {'cab': trains.quiet(True).bake('train-quiet-cab'), 'mid': trains.quiet(False).bake('train-quiet-mid')}
    mall.store(b[34]); mall.parking(b[29]); mall.walkways(town); market.market(b[38]); mall.footbridge(town, land); culture.culture(town); furniture.furniture(dict(enumerate(b))); parish.church(town, put); school.schools(town); ward.ward(town, put); hub.house(town); say('landmarks')
    homes.twins(town, put); homes.quartet(town, put); homes.apartments(town, put); homes.stepped(town, put); shops.fill_in(town, cafe.CAFE); spots = cafe.cafe(town, land); fronts.bake(); say('homes and shops')
    say('fields touching something:', sports.sports(town)); future.noise_tunnel(); future.school_tunnel(); future.harbour(town, land)
    src = life.sources(); lots, report = life.car_parks(town, put, src); say('car parks (x, y, bays):', report)
    halts = depot.places(town); hill = flowerhill.rooms() + [school.FIELD, school.GROUND, ward.APRON, hub.ROOM]; lots += [r for r in hill]; taken = unary_union(sports.FIELDS + lots + [h['room'] for h in halts] + [buses.swept(3.9), life.SQUARE.buffer(2), box(-60, 150, -8, 195)]); plants, count = nature.nature(town, land, put, taken); say('plants', count)
    for x, y in spots: put(plants['oak'], x, y, life.WALK, x + y, .72)
    plaza = life.square(town, land, put, src, plants); village.village(town, land, put, plants); flowerhill.village(town, put, src, plants); hub.grounds(put, plants); school.grounds(town, put, plants); depot.stops(halts, put, src); free = life.verge(town, lots + [h['room'] for h in halts]); lit = life.furnish(town, land, put, src, free, plaza)
    say('street trees', nature.avenue_trees(town, land, put, plants, free.difference(unary_union([p.buffer(3) for p in lit] + [buses.swept(4.4)]))))
    scene['routes'] = json.dumps(traffic.traffic(lines, put, src, white)); scene['pads'] = json.dumps([[round(v, 2) for v in p] for p in blocks.PADS])
    for i, p in enumerate(blocks.PADS[:4:2]): o = put(src['drone'], *p); o['fly'] = i
    say('traffic; landing pads', len(blocks.PADS))
