"""Everything that stands on the island, in building order. Each part takes the Park helper."""
import alpine, backs, carousel, dressing, drives, fable, fair, filler, finish, flume, kiddie, roses, season, ship, stage, sleds, steel, street, timber, valley, water, wheel, woods, zoo
from form import Kit
from track import pose


def wooden(park):
    base = park.land.base['coaster']; t = timber.track(park.data, base)
    k = Kit(); timber.rails(k, t); k.bake('ride-timber-track')
    k = Kit(); timber.trestle(k, park.land, t); k.bake('ride-timber-frame')
    ring, z = park.building(114, -407); k = Kit(); timber.station(k, base, park.land); k.bake('place-timber-station')
    run(park, t, timber.car().bake('car-timber'), 6, 3.6, 16)


def run(park, t, car, cars, gap, wait=0., up=.06, lead=None):
    """Stand the cars at the station; the viewer moves every copy named car-… along rides.json."""
    step = t.long / len(t.p)
    for n in range(cars):
        o = park.put(car if n or not lead else lead, 0, 0, 0); pose(o, t, -round((n * gap) / step), up)
    park.rides.append({**t.data(car.name, cars, gap, wait), 'up': up, 'lead': lead.name if lead else ''})


def metal(park):
    t = steel.big(park); run(park, t, steel.car('red', 'ivory').bake('car-steel'), 7, 2.4, 9, .1)
    t = steel.small(park); lead = steel.dragon().bake('car-junior-head'); tail = steel.car('yellow', 'green-rail').bake('car-junior')
    run(park, t, tail, 5, 2.3, 5, .1, lead)


PARTS = [('timber', wooden), ('steel', metal), ('wheel', wheel.ferris), ('carousel', carousel.grand),
         ('rose', roses.rose_garden), ('season', season.season_garden), ('stage', stage.stage), ('gardenside', stage.gardenside),
         ('street', street.street),
         ('alpine', alpine.village), ('sleds', sleds.sleds), ('zoo', zoo.zoo), ('valley', valley.valley), ('kiddie', kiddie.kiddie), ('ship', ship.pirate), ('crown', ship.crown), ('flume', flume.flume), ('fable', fable.fable), ('fair', fair.fair), ('water', water.water), ('cables', flume.cables),
         ('filler', filler.filler), ('harbour', drives.arrival), ('backs', backs.backs), ('finish', finish.finish), ('dressing', dressing.dressing), ('woods', woods.woods)]
