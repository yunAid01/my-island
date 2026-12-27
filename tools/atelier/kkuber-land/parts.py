"""Everything that stands on the island, in building order. Each part takes the Park helper."""
import timber
from form import Kit
from track import pose


def wooden(park):
    base = park.land.base['coaster']; t = timber.track(park.data, base)
    k = Kit(); timber.rails(k, t); k.bake('ride-timber-track')
    k = Kit(); timber.trestle(k, park.land, t); k.bake('ride-timber-frame')
    ring, z = park.building(114, -407); k = Kit(); timber.station(k, base, park.land); k.bake('place-timber-station')
    train(park, t, timber.car().bake('car-timber'), 6, 2.9, 16)


def train(park, t, car, cars, gap, wait=0., up=.06):
    """Stand the cars at the station; the viewer moves every copy named car-… along rides.json."""
    step = t.long / len(t.p)
    for n in range(cars):
        o = park.put(car, 0, 0, 0); pose(o, t, -round((n * gap) / step), up)
    park.rides.append(t.data(car.name, cars, gap, wait))


PARTS = [('timber', wooden)]
