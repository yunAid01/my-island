"""Cedar window box, a cat-faced letterbox and the rose-cottage border planting."""
from math import cos, sin, pi, tau
from shapes import box, rail, plaque, lathe, skin, tube, mesh, move

timber, cherry, wheat = 0xb86a3c, 0x763b32, 0xffcb7b
pine, teal, mint, milk = 0x145554, 0x168a84, 0x70d7b8, 0xfff2d1
ink, coral, rose, brass = 0x392730, 0xf45347, 0xff9488, 0xffb438
green, sage, lime = 0x328455, 0x6caf43, 0x97cb4d


def _leaf(base, azimuth, reach, lift, width, tint):
    # Fold a blade over its midrib, twisting the edge as the tip turns out.
    with move(base, (0, azimuth, 0)):
        v = []
        for a, b, w, curl in [(0,0,.18,0), (.23,.47,.89,.12), (.58,.87,1,-.26)]:
            z, y, r = a*reach, b*lift, w*width
            v.extend([(-r,y-r*curl,z), (0,y,z-.42*r),
                      (r,y+r*curl,z), (0,y,z+.18*r)])
        v.append((-.39*width,lift,reach))
        faces = [(0,1,2,3)]
        for k in range(4):
            j = (k+1)%4
            for n in (0,4):
                faces.append((n+k,n+k+4,n+j+4,n+j))
            faces.append((8+k,12,8+j))
        mesh('Folded blade',tint,v,faces,smooth=True)


def _petal(name, color, stations):
    # Each station follows the petal from the calyx to its flared lip.
    # A crescent cross-section gives the blossom a real concave opening.
    skin(name,color,[
        [(-w,y,z), (0,y,z+bow), (w,y,z), (0,y,z+bow-.009)]
        for y,z,w,bow in stations
    ],smooth=True)


def _tulip(x, z, top, tilt, spread, dark, light):
    root = (x,.31,z)
    neck = (x-.28*tilt,top,z+.044)
    tube('Bending stem',green,[root,(x+.019,.473,z-.021),
         (x-.11*tilt,top-.117,z-.009),neck],[.021,.02,.016,.017],sides=6)
    _leaf(root,1.25,.162,.333,.053,sage)
    _leaf(root,-1.83,.149,.384,.057,green)
    _leaf(root,.12,.12,.261,.061,lime)
    with move(neck,(.196,x*3.1,tilt)):
        for j in range(6):
            outer = j%2 == 0
            w = .104 if outer else .078
            rim = (.058+spread) if outer else .039+spread*.6
            h = (.192 if outer else .239)+.013*sin(j)
            with move(rot=(0,j*pi/3,0)):
                _petal('Outer tepal' if outer else 'Inner tepal', dark if outer else light,
                       [(0,.004,.021,.014),(.058,w*.61,w*.86,.042),
                        (h*.72,w*.69,w,.039),(h,rim,.031,.014)])
        lathe('Flower throat',brass,[(0,.028),(.128,.021),(.15,.01)],sides=6)


def bloom():
    # The box rests on two skids, with stacked cedar boards and painted hardware.
    for s in (-1,1):
        box('Skid',cherry,(s*.546,.048,0),(.153,.096,.564),.012)
        box('End board',timber,(s*.66,.207,0),(.062,.272,.499),.009)
        for i,paint in enumerate((0xe48c43,0xf7af59)):
            box('Cedar course',paint,(0,.139+i*.121,s*(.253+i*.013)),
                (1.374,.119,.052),.009,(-s*.105,0,0))
        box('Sill',pine,(0,.085,s*.251),(1.394,.053,.077),.006)
        box('Mint coping',mint,(0,.352,s*.267),(1.5,.075,.101),.014)
        box('Coping return',mint,(s*.699,.352,0),(.102,.074,.445),.012)
        for t in (-1,1):
            box('Painted angle',teal,(s*.632,.209,t*.281),(.087,.239,.047),.007)
            for y in (.132,.273):
                lathe('Brass stud',brass,[(0,.018),(.009,.019),(.015,.012)],
                      (s*.632,y,t*.302),6,(t*pi/2,0,0))
    box('Potting mix',0x59382c,(0,.221,0),(1.3,.232,.463))
    # Bisque tag inset in a darker, mitred surround.
    tag=[(-.159,-.04),(-.124,-.072),(.124,-.072),(.159,-.04),
         (.159,.04),(.124,.072),(-.124,.072),(-.159,.04)]
    plaque('Tag surround',cherry,tag,.028,(0,.211,.291))
    plaque('Bisque tag',milk,[(x*.91,y*.81) for x,y in tag],.01,(0,.211,.309))
    plaque('Tulip stamp',coral,[(-.041,.032),(-.014,.019),(0,.042),(.014,.019),(.041,.032),
           (.037,-.006),(.016,-.022),(.004,-.022),(.004,-.041),(-.004,-.041),
           (-.004,-.022),(-.016,-.022),(-.037,-.006)],.005,(0,.211,.316))
    for spec in [
        (-.482,-.026,.706,.224,.061,0xe64038,0xff7961),
        (-.247,.044,.637,.095,.013,0xff9941,0xffce51),
        (-.015,-.061,.81,-.075,.061,0xe83c72,0xff9eac),
        (.225,.057,.662,.059,.025,0xff7948,0xffcc57),
        (.475,-.04,.755,-.213,.044,0xeb4644,0xff887e),
    ]:
        _tulip(*spec)


def posy():
    # Nine overlapping petals around a faceted pollen crown. Keep this tiny
    # plant lean enough to instance along both side paths.
    tube('Rose stem',green,[(0,0,0),(0,.348,0)],.018,sides=4)
    for angle,length,hue in [(-1.74,.363,green),(1.29,.354,sage),(-.27,.254,sage),(2.99,.255,green)]:
        _leaf((0,.024,0),angle,length,.212+.04*cos(angle),.086,hue)
    with move((.0,.332,.0),(.824,.17,-.062)):
        for j in range(5):
            with move(rot=(0,j*tau/5,0)):
                _petal('Cupped outer petal',0xf45b8b if j%2 else 0xff83a0,
                       [(0,.009,.022,.01),(.024,.085,.087,.032),
                        (.071,.141,.105,.039),(.106,.183,.057,.012)])
        for j in range(4):
            with move(rot=(0,j*tau/4+.54,0)):
                _petal('Blush petal',0xffbdc7,
                       [(.028,.01,.018,.01),(.07,.052,.071,.023),
                        (.104,.078,.081,.026),(.138,.097,.047,.015)])
        lathe('Golden stamens',brass,[(.075,.073),(.148,.036)],sides=5)


def _arch(radius, rise):
    return [(radius*cos(i*pi/14),1.158+rise*sin(i*pi/14)) for i in range(15)]


def post():
    # Two scroll brackets transfer the weight of the roof to the post.
    box('Stone shoe',pine,(0,.055,0),(.389,.11,.373),.017)
    box('Shoe lip',teal,(0,.132,0),(.332,.056,.33),.011)
    box('Cedar post',timber,(0,.469,0),(.19,.677,.174),.013)
    box('Base collar',wheat,(0,.189,0),(.228,.066,.209),.009)
    for s in (-1,1):
        plaque('Haunched corbel',0xe69651,
               [(s*x,y) for x,y in [(.067,.439),(.119,.462),(.148,.551),(.19,.623),
                (.263,.683),(.339,.716),(.368,.785),(.067,.785)]],
               .114,rot=(0,-pi/2,0))
        box('Post inlay',wheat,(0,.534,s*.088),(.026,.432,.01))
    box('Mounting shelf',cherry,(0,.806,0),(.687,.067,.843),.012)
    box('Shelf nosing',wheat,(0,.846,0),(.725,.048,.878),.011)
    box('Letter tray',pine,(0,.894,0),(.673,.054,.817),.008)
    for s in (-1,1):
        box('Side skin',teal,(s*.31,1.033,0),(.051,.25,.79))
    outer, inner = _arch(.345,.264),_arch(.306,.228)
    plaque('Rolled metal hood',mint,outer+inner[::-1],.867)
    for z in (-.399,.398):
        plaque('Pressed seam',teal,_arch(.353,.274)+_arch(.339,.257)[::-1],.037,(0,0,z))
    plaque('Rear door',teal,_arch(.315,.239)+[(-.315,.906),(.315,.906)],.04,(0,0,-.38))
    plaque('Rear enamel panel',mint,[(-.24,-.119),(.24,-.119),(.24,.119),(-.24,.119)],
           .021,(0,1.112,-.41),.008)
    for s in (-1,1):
        rail('Envelope fold',pine,(s*.222,1.209,-.424),(0,1.073,-.424),.015,.014)
    plaque('Wax seal',coral,[(-.05,.019),(-.039,.043),(-.018,.05),(0,.031),
           (.018,.05),(.039,.043),(.05,.019),(.039,-.011),(0,-.046),(-.039,-.011)],
           .018,(0,1.079,-.44))
    # Separate front pieces form a real mail slot above its recessed lining.
    plaque('Front arch',mint,_arch(.312,.235)+[(-.312,1.102),(.312,1.102)],.054,(0,0,.386))
    box('Slot shadow',ink,(0,1.015,.332),(.528,.145,.018))
    for s in (-1,1):
        box('Slot jamb',milk,(s*.269,1.013,.391),(.088,.185,.069),.009)
        box('Slot edge',milk,(0,1.013+s*.059,.392),(.471,.064,.069),.007)
        lathe('Hinge knuckle',brass,[(-.064,.028),(.064,.028)],(s*.174,.918,.431),8,(0,0,pi/2))
    rail('Hinge pin',cherry,(-.268,.918,.43),(.268,.918,.43),.024,.024)
    # The ear flanges follow the front curve instead of floating above it.
    for s in (-1,1):
        for name,tint,depth,z,outline in [
            ('Ear flange',teal,.097,.355,[(.089,1.376),(.205,1.52),(.258,1.556),
             (.289,1.546),(.304,1.47),(.301,1.256),(.221,1.306)]),
            ('Ear enamel',rose,.017,.409,[(.159,1.379),(.25,1.489),(.256,1.361),(.219,1.341)]),
        ]:
            plaque(name,tint,[(s*x,y) for x,y in outline],depth,(0,0,z),.004)
        lathe('Onyx eye',ink,[(0,.033),(.017,.036),(.027,.029),(.032,.011)],
              (s*.111,1.261,.409),10,(pi/2,0,0),True)
        lathe('Catchlight',milk,[(0,.01),(.004,.01)],(s*.111-.009,1.273,.438),6,(pi/2,0,0))
        plaque('Cheek enamel',rose,[(-.044,0),(-.023,.023),(.029,.021),(.044,.001),
               (.024,-.02),(-.028,-.021)],.013,(s*.165,1.205,.416))
        for dy in (-1,1):
            tube('Whisker',ink,[(s*.218,1.204+dy*.015,.425),
                  (s*.267,1.204+dy*.024,.429),(s*.347,1.204+dy*.041,.438)],
                  [.009,.008,.004],sides=5)
        tube('Cat smile',ink,[(0,1.179,.427),(s*.028,1.153,.427),
             (s*.062,1.158,.427),(s*.079,1.173,.427)],.009,sides=5)
    plaque('Nose',ink,[(-.036,.012),(-.023,.024),(.023,.024),(.036,.012),
           (0,-.021)],.027,(0,1.202,.422),.004)
    # Signal arm slides past the pressed roof seam on a brass pivot.
    with move((.388,1.02,-.157),(0,pi/2,0)):
        plaque('Signal arm',coral,[(-.025,-.032),(.026,-.032),(.026,.477),
               (-.006,.491),(-.047,.479),(-.253,.479),(-.214,.39),(-.253,.313),
               (-.025,.313)],.047,bevel=.008)
        plaque('Enamel star',milk,[(.059*cos(j*pi/4)*(.46 if j%2 else 1),
               .062*sin(j*pi/4)*(.46 if j%2 else 1)) for j in range(8)],.008,(-.132,.398,.026))
        lathe('Pivot',brass,[(-.058,.056),(.029,.059),(.047,.044)],sides=10,rot=(pi/2,0,0))
        box('Screw slot',cherry,(0,0,.047),(.047,.009,.005),rot=(0,0,.64))
