"""A windswept flowering cherry. Game space has Y up and +Z towards the path."""
from math import cos, sin, tau
from shapes import mesh, tube


def _shell(name, color, foot, rings, tip, smooth=True):
    """Connect unequal, lobed contours with a fan only at the very ends."""
    n = len(rings[0])
    points = [foot] + [p for row in rings for p in row] + [tip]
    faces = []
    for i in range(n):
        a, b = 1 + i, 1 + (i + 1) % n
        faces.append((0, a, b))
        for _ in range(len(rings)-1):
            faces.append((a, a+n, b+n, b))
            a, b = a+n, b+n
        faces.append((len(points)-1, b, a))
    mesh(name, color, points, faces, smooth=smooth)


def _timber():
    # Twist continuously from six buttresses to the narrow crotch.
    rings = []
    for x,y,z,r,flare in [
        (0,0,0,.38,.37), (.022,.19,0,.318,.208), (.085,.52,.025,.27,.058),
        (.092,.93,.034,.222,.02), (-.062,1.37,.02,.225,.026),
        (-.182,1.61,-.03,.254,.026), (-.111,1.88,-.02,.216,.021),
        (.108,2.16,-.054,.139,.015), (.134,2.58,-.09,.11,.005)]:
        ring = []
        for i in range(12):
            a = tau*i/12 + .27*y
            radius = r*(1+.084*sin(3*a+y)) + (0 if i%2 else flare*(.8+.19*cos(a*2)))
            ring.append((x+cos(a)*radius, y, z+sin(a)*radius*.89))
        rings.append(ring)
    _shell("Fluted bole", 0x8a4c43, (0,0,0), rings, (.16,2.69,-.1))

    # The forks terminate inside individual masses of blossom.
    for line, radii in [
        ([(-.11,1.54,.00),(-.39,1.87,.18),(-.85,2.04,.29),(-1.14,2.34,.38),(-1.15,2.73,.40)], [.185,.152,.122,.10,.052]),
        ([(-.54,1.89,.21),(-.66,2.23,-.04),(-.76,2.54,-.43),(-.86,3.02,-.69)],[.12,.107,.092,.051]),
        ([(-.83,2.02,.285),(-1.25,2.13,.155),(-1.47,2.44,.24)],[.091,.066,.029]),
        ([(-.09,1.66,-.07),(.44,1.91,.01),(.87,1.99,.16),(1.21,2.26,.05),(1.31,2.57,.01)],[.162,.129,.116,.079,.044]),
        ([(.71,1.95,.11),(.92,2.29,-.18),(.97,2.56,-.60),(.76,3.03,-.71)],[.104,.085,.062,.035]),
        ([(.08,2.03,-.047),(.13,2.51,-.11),(-.17,3.01,-.28),(-.14,3.46,-.25),(.112,3.98,-.21)],[.14,.123,.105,.087,.045]),
        ([(.12,2.37,-.1),(-.17,2.66,.32),(-.41,2.94,.62),(-.36,3.26,.84)],[.104,.084,.073,.046]),
        ([(.86,2.,.161),(.80,2.39,.47),(.49,2.7,.61),(.47,3.08,.73)],[.084,.078,.066,.032]),
        ([(-.17,2.96,-.22),(-.62,3.25,-.32),(-.80,3.65,-.25)],[.089,.072,.039]),
    ]:
        tube("Crown scaffold", 0x77413b, line, radii, sides=6)

    # Pruned branch collar and irregular annual rings at eye level.
    for r,z,tint in [(.123,.244,0x67352f),(.093,.266,0xbf7652),(.054,.272,0x7b3f39)]:
        edge = [(.085+r*cos(tau*i/8),.91+r*1.29*sin(tau*i/8),z) for i in range(8)]
        _shell("Knot",tint,(.09,.91,.167),[edge],(.098,.94,z+.013),False)


def _flower(point, angle, size, phase):
    # Shallow folded bowl with five notched petals and a raised golden heart.
    x,y,z = point
    def place(u,v,d):
        f = size*(.86*d-.51*v)
        return (x + f*cos(angle) - size*u*sin(angle), y+size*(.86*v+.51*d),
                z + f*sin(angle) + size*u*cos(angle))
    rim = []
    for lobe in range(5):
        for offset, radius, lift in [(-.5,.31,.18),(-.26,.83,.29),(-.11,1,.36),
                                     (0,.82,.27),(.16,1,.32),(.30,.76,.22)]:
            a = phase+(lobe+offset)*tau/5
            rim.append(place(radius*cos(a), radius*sin(a), lift))
    _shell("Five petals",0xfff2df,place(0,0,-.24),[rim],place(0,0,.17))
    heart = [place(.248*cos(tau*j/5),.248*sin(tau*j/5),.23) for j in range(5)]
    _shell("Pollen",0xffb52a,place(0,0,.01),[heart],place(0,0,.36),False)


def _spray(center, width, height, depth, phase, tint, flowers=(), small=False):
    # The lowest row folds back under the skirt. Stagger the lobes and move
    # the high point downwind, so the outline changes as the viewer walks.
    x,y,z = center
    n = 10 if small else 16
    contour = [(.47,.048),(1,.34),(.884,.69),(.47,.92)]
    if small:
        contour = [(.67,.1),(1,.463),(.6,.83)]
    rings = []
    for radius, h in contour:
        row = []
        for i in range(n):
            a = tau*i/n
            wave = sin(5*a+phase) + .51*cos(3*a-phase)
            r = radius*(1+.113*wave+.051*cos(7*a-3*h))
            bend = .065*wave-.077*sin(a+phase)
            row.append((x+width*(r*cos(a)+.13*(h-.43)),
                        y+height*(h+bend*radius),z+depth*r*sin(a)))
        rings.append(row)
    _shell("Blooming bough",tint,(x,y,z),rings,(x+.16*width,y+height,z-.069*depth))
    for i,size in flowers:
        _flower(rings[2][i],tau*i/n,size,phase+i)


def cherry():
    _timber()
    # Back boughs, low sweeping arms, then the branches above the fork.
    _spray((-.84,2.49,-.66),.91,1.39,.914,1.77,0xe65d89,[(10,.142)])
    _spray((.73,2.58,-.72),.87,1.32,.96,2.37,0xf57b9b,[(14,.148)])
    _spray((-1.045,2.257,.37),.823,1.067,.872,.36,0xf8819c,[(6,.174),(8,.115)])
    _spray((1.144,2.13,.086),.718,1.184,.87,2.07,0xe96586,[(1,.13),(3,.159)])
    _spray((.56,2.545,.722),.88,1.37,.744,3.9,0xff97ae,[(4,.161)])
    _spray((-.405,2.77,.803),.858,1.266,.696,.81,0xffacc0,[(6,.147)])
    _spray((-.788,3.236,-.1),.752,1.02,.783,1.11,0xff94b3,[(8,.13)])
    _spray((.077,3.34,-.136),.941,1.358,1.006,2.56,0xffb2c5,[(2,.165),(5,.145)])
    for loc,w,h,d,p,tint in [
        ((-1.24,2.737,.29),.565,.68,.499,1.07,0xffaeb5),
        ((1.09,2.637,.024),.607,.758,.556,.34,0xff9fb1),
        ((-.43,3.309,.68),.534,.799,.659,1.32,0xffc2cb),
        ((.38,3.598,-.657),.664,.764,.60,4.86,0xffb5c4),
    ]:
        _spray(loc,w,h,d,p,tint,small=True)
