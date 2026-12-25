"""Island duelling gear. The hand is centred on the origin, point along +Z."""
from math import pi
import shapes
from shapes import lathe, move, plaque, skin, tube

NAVY, SEA, JADE = 0x22375A, 0x115C72, 0x18ACA4
LEATHER, CEDAR, BRONZE = 0x703345, 0xB55F39, 0xAC532D
BRASS, GOLD, CREAM = 0xED8927, 0xFFCA46, 0xFFF1B1
SKY, FOAM, ICE = 0x63ACD9, 0xBEF9FF, 0xF7FFFF
SCARLET, CORAL = 0xCB3051, 0xFF634C


def _axial(name, metal, sections, facets=14):
    # Turned parts are round; only the blade keeps its cut facets.
    shapes.crease = .8
    lathe(name, metal, sections, sides=facets, rot=(pi/2,0,0))
    shapes.crease = None


def _edge(name, courses):
    # Flat bevels, central ridge and narrow cutting margins. Each shoulder
    # follows the blade silhouette from the ricasso to the point.
    skin(name, ICE, [[(-w,0,z),(-.77*w,h*.49,z),(0,h*.75,z),
                      (.77*w,h*.49,z),(w,0,z),(.77*w,-h*.49,z),
                      (0,-h*.75,z),(-.77*w,-h*.49,z)] for z,w,h in courses])
    skin("Honed facets", SKY, [[(-w*.847,0,z),(0,h*1.35,z),
                                 (w*.847,0,z),(0,-h*1.35,z)]
                                for z,w,h in courses[:-1]])
    skin("Polished rib", FOAM, [[(-.135*w,h*1.16,z),(0,h*1.43,z),
                                  (.135*w,h*1.16,z),(.135*w,-h*1.16,z),
                                  (0,-h*1.43,z),(-.135*w,-h*1.16,z)]
                                 for z,w,h in courses[1:-1]])


def _jewel(z, size, hue):
    for k in [-1,1]:
        def bezel(label, tint, layers):
            rows=[]
            for depth,r in layers:
                x = size*r
                y = k*depth
                rows.append([(-x,y,z),(0,y,z+x*1.31),(x,y,z),(0,y,z-x*1.31)])
            skin(label,tint,rows)
        bezel("Star setting", GOLD, [(.026,.93),(.063,1),(.073,.84)])
        bezel("Cut stone", hue, [(.067,.79),(.082,.69),(.099,.31)])
        bezel("Pinpoint", CREAM, [(.098,.19),(.101,.14)])


def _wrap(z, n, color):
    for i in range(n):
        with move((0,0,z+.051*i), (0, .19 if i%2 else -.19, 0)):
            _axial("Grip wrap",color,[(-.021,.045),(-.017,.052),
                                      (.017,.052),(.021,.045)])


def sword():
    _axial("Handgrip", NAVY, [(-.17,.042),(.156,.043)])
    _wrap(-.115,5,SEA)
    _axial("Counterweight", BRASS, [(-.218,.027),(-.181,.079),(-.14,.048),(-.12,.054)])
    _axial("Pommel cord", GOLD, [(-.186,.077),(-.169,.082),(-.158,.071)])
    _axial("Guard socket", BRONZE, [(.124,.053),(.158,.084),(.231,.086)])
    _edge("Tide blade", [(.187,.074,.033),(.253,.135,.038),(.346,.119,.038),
                         (.82,.097,.031),(1.087,.089,.027),(1.285,.019,.009),
                         (1.32,.003,.002)])
    # Backswept gull wings, built around a full-width bronze tang.
    for side in [-1,1]:
        def wing(outline):
            return [(side*x,z) for x,z in outline]
        plaque("Wing guard",BRASS,wing([(0,.128),(.128,.115),(.24,.154),(.209,.266),
                (.145,.215),(.097,.205),(.052,.267),(0,.244)]),
               .094,bevel=.01,rot=(pi/2,0,0))
        plaque("Enamel guard",SEA,wing([(.032,.169),(.125,.142),(.207,.167),
                (.194,.214),(.146,.185),(.103,.181),(.064,.224)]),
               .102,bevel=.004,rot=(pi/2,0,0))
        plaque("Wing tip",GOLD,wing([(.197,.19),(.235,.167),(.216,.283),(.173,.233)]),
               .102,bevel=.005,rot=(pi/2,0,0))
    plaque("Rain guard",NAVY,[(0,.123),(.105,.22),(0,.393),(-.105,.22)],
           .107,bevel=.008,rot=(pi/2,0,0))
    _jewel(.217,.08,JADE)


def _ribbon(name,tint,path):
    # Cross sections are folded at the centre rather than laid on one plane.
    rows=[]
    for x,y,z,w in path:
        rows.append([(x,y-.012,z-w),(x,y+.009,z),(x,y-.012,z+w),
                     (x,y-.025,z+w),(x,y-.004,z),(x,y-.025,z-w)])
    skin(name,tint,rows)


def spear():
    _axial("Cedar haft",CEDAR,[(-.356,.037),(-.095,.041),(.86,.039),(1.419,.034)])
    _axial("Butt shoe",NAVY,[(-.388,.017),(-.345,.061),(-.286,.05)])
    _axial("Butt collar",BRASS,[(-.318,.058),(-.287,.057),(-.278,.04)])
    _axial("Grip underlay",LEATHER,[(-.178,.045),(.202,.045)])
    _wrap(-.146,7,SEA)
    for z in [-.18,.193,.822,.956,1.265]:
        _axial("Binding",GOLD,[(z-.021,.044),(z-.014,.054),(z+.013,.054),(z+.02,.044)])
    _axial("Sleeve",SEA,[(.839,.042),(.936,.042)])
    for side in [-1,1]:
        tube("Gold inlay",BRASS,[(0,side*.041,.865),(0,side*.042,.915)],.008,5)
    _axial("Socket",NAVY,[(1.28,.045),(1.374,.074),(1.467,.041)])
    _axial("Scarf knot",SCARLET,[(1.301,.061),(1.336,.087),(1.371,.079)])
    _ribbon("Short tail",SCARLET,[(.04,0,1.337,.042),(.132,.01,1.291,.058),
                                   (.174,-.013,1.186,.042),(.241,-.042,1.147,.009)])
    _ribbon("Long tail",CORAL,[(.029,.039,1.339,.043),(.121,.057,1.267,.061),
                                (.127,.048,1.121,.054),(.193,.021,1.008,.043),
                                (.164,-.027,.947,.009)])
    _axial("Gilded neck",GOLD,[(1.373,.072),(1.402,.085),(1.426,.053)])
    _edge("Reed head",[(1.39,.047,.027),(1.472,.123,.037),(1.56,.103,.034),
                       (1.715,.069,.027),(1.862,.018,.009),(1.90,.003,.002)])
    for side in [-1,1]:
        plaque("Barb",BRASS,[(side*x,z) for x,z in [(.013,1.388),(.144,1.438),
              (.175,1.539),(.121,1.485),(.052,1.459)]],.061,bevel=.006,rot=(pi/2,0,0))
    _jewel(1.444,.061,CORAL)
