"""Ground floors for halls and cottages: where the door goes, what stands beside it, how the wall meets the soil."""
from craft import cornice, door, pilaster, shift, slab, soil, window
from shops import awning, lantern
from form import beam


def hood(k, f, u, z, w, roof='shingle', wood='half-timber', deep=1.2):
    """Small pitched roof over a door, carried by two curved brackets."""
    p = lambda a, d, h: (*f.at(u + a, -d), z + h); h = w * .3; e = w / 2
    for a, b in ((-e, 0), (0, e)):
        q = [p(a, deep, 0 if a else h), p(b, deep, 0 if b else h), p(b, -.1, 0 if b else h), p(a, -.1, 0 if a else h)]; k.face(q, roof); k.face([(x, y, t - .1) for x, y, t in q[::-1]], wood)
    k.face([p(-e, deep, -.1), p(e, deep, -.1), p(0, deep, h - .02)], 'ivory')
    for a, b in ((-e, 0), (e, 0)): beam(k, p(a, deep + .03, -.04), p(b, deep + .03, h - .04), .08, .2, wood, True)
    for a in (-e + .2, e - .2): beam(k, p(a, 0, -.12), p(a, deep, -.12), .12, .14, wood, True); beam(k, p(a, 0, -1), p(a, deep * .8, -.16), .1, .12, wood)


def ground(k, f, u0, u1, z, wood='wine', trim='ivory', stone='stone-dark', bay=2.7, high=1.6, sill=.85, glass='glass-light', box=None, shutter=None, over='hood', every=5, foot=.55, first=None):
    """One storey of openings. Every fifth bay (or the middle one) is a door when the soil outside allows it."""
    w = u1 - u0; n = max(1, round(w / bay)); s = w / n; first = (n // 2 if n < every * 1.6 else every // 2) if first is None else first; gaps = [u0]
    for i in range(n):
        u = u0 + (i + .5) * s; low, up = soil(f, u - s * .3, u + s * .3); b = max(z, up) + .05; leaves = 2 if s > 2.55 else 1
        if i % every == first % every and s > 1.5 and up < z + .5 and z - low < 1.5:
            door(k, f, u, b, leaves, wood, trim, high > 1.3); half = leaves * .49 + .17; gaps += [u - half, u + half]
            if over == 'hood' and high > 1.3: hood(k, shift(f, .02), u, b + 3.25 if high > 1.3 else b + 2.6, leaves * 1 + 1.1)
            elif over == 'cloth': awning(k, f, u - s * .48, u + s * .48, b + 3.35, 1.3, .45, ('red' if i % 2 else 'cyan', 'ivory'))
            if s > 2.2 + leaves * .4: [lantern(k, f, u + d * (half + .32), b + 2.35, .8) for d in (-1, 1)]
        elif up < z + sill: window(k, f, u, z + sill, min(1.5, s * .52), high, trim, glass, shutter if s > 2.3 else None, box if i % 2 == 0 or n < 4 else None)
    gaps.append(u1); low, up = soil(f, u0, u1)
    if foot:
        for a, b in zip(gaps[::2], gaps[1::2]): b - a > .1 and slab(k, f, a, b, min(low, z) - .6, max(z, min(up, z + .4)) + foot, .1, stone, under=False); b - a > .1 and slab(k, f, a, b, max(z, min(up, z + .4)) + foot, max(z, min(up, z + .4)) + foot + .08, .15, stone, under=False)
    return gaps


def corners(k, f, u0, u1, z0, z1, wood='half-timber', wide=.26, out=.09):
    """Corner boards and the plate the rafters rest on."""
    slab(k, f, u0, u0 + wide, z0, z1, out, wood, under=False); slab(k, f, u1 - wide, u1, z0, z1, out, wood, under=False); slab(k, f, u0, u1, z1 - .24, z1, out + .03, wood)
    n = max(2, round((u1 - u0) / 1.1))
    for i in range(n): u = u0 + (u1 - u0) * (i + .5) / n; slab(k, f, u - .06, u + .06, z1 - .42, z1 - .24, .42, wood)          # rafter feet


def entrances(k, f, z, tall, bay=3.4, tone='green-rail', trim='ivory', cloth='red', posts=True, top=True, teeth='ivory', fine=.6, most=9):
    """Dresses a wall already drawn by facade.storeys: posts between the bays, doors in some of them, a bracketed cornice. fine=0 keeps far-off halls light."""
    if f.long < 4: return
    n = max(1, int(f.long / bay + .45)); w = f.long / n
    if posts:
        for i in range(0, n + 1, 2 if n > 8 else 1): u = min(f.long - .2, max(.2, i * w)); up = soil(f, u, u)[1]; up < z + 1 and pilaster(k, f, u, max(z, up) - .05, z + tall - .1, trim, min(.36, w * .12), .15)
    if top and fine: cornice(k, f, 0, f.long, z + tall - .32, trim, .45, fine, teeth)
    elif top: slab(k, f, 0, f.long, z + tall - .3, z + tall, .3, teeth)
    for i in range(n):
        if i % 4 != (n // 2) % 4 or w < 2.4 or abs(i - n // 2) > most * 2: continue
        u = (i + .5) * w; low, up = soil(f, u - 1.1, u + 1.1)
        if up > z + .45 or z - low > 1.5: continue
        b = max(z, up) + .05; slab(k, f, u - 1.2, u + 1.2, b, b + DOORWAY, .03, trim, under=False); door(k, shift(f, .03), u, b, 2, tone, trim); [lantern(k, f, u + s * 1.42, b + 2.5, .8) for s in (-1, 1) if fine]
        if cloth: awning(k, f, u - 1.7, u + 1.7, b + 3.45, 1.35, .45, (cloth, 'ivory'))


DOORWAY = 3.02
