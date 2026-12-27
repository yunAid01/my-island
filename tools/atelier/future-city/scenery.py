"""Everything that stands on the plan: big landmarks, homes, shops, parks, trees, street things, and what moves."""
import math
from shapely.geometry import LineString
import culture
import mall
import rail
import trains
from town import RAIL


def rolling(lines, put):
    """Two commuter sets on the main line for the stills, long rows asleep in the yard, templates for the viewer."""
    cars = {'cab': trains.commuter(True).bake('train-commuter-cab'), 'mid': trains.commuter(False).bake('train-commuter-mid')}
    white = {'cab': trains.quiet(True).bake('train-quiet-cab'), 'mid': trains.quiet(False).bake('train-quiet-mid')}

    def set_out(kit, line, s, n):
        for i in range(n):
            a, b = line.interpolate(s + i * 20.2), line.interpolate(s + i * 20.2 + 19.6); t = math.atan2(b.y - a.y, b.x - a.x)
            put(kit['cab' if i in (0, n - 1) else 'mid'], (a.x + b.x) / 2, (a.y + b.y) / 2, RAIL, t + (math.pi if i == 0 else 0))
    rows = [g for g in lines if g.bounds[1] < -600 and g.length > 170 and abs(g.interpolate(.02, True).x + 15.8) > 9]
    for i, g in enumerate(rows):
        g = g if g.coords[0][1] < g.coords[-1][1] else g.reverse()
        if i % 3 != 1: set_out(cars, g, 8 + i % 4 * 6, min(6 + i % 3, int((g.length - 60) / 20.2)))
    north = [LineString(rail.route(lines, (x, 572), (e, -646))) for x, e in ((3.3, -11.8), (-1.2, -19.8))]
    set_out(white, north[0], 495, 6)
    return {'train': [[[round(v, 2) for v in p] for p in g.simplify(.1).coords] for g in north]}


def everything(town, land, lines, put, say):
    moving = rolling(lines, put); say('trains'); b = town.buildings
    mall.store(b[34]); mall.parking(b[29]); mall.walkways(town); mall.market(b[38]); mall.footbridge(town, land); culture.culture(town); say('landmarks')
    return moving
