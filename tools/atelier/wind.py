"""Small harbour mill and the watchmaker's star lamp. Y up, front toward +Z."""
from math import cos, pi, sin
from shapes import box, rail, plaque, lathe, skin, tube, move

OAK, CHERRY, HONEY = 0x7D3E2B, 0xAD5E37, 0xE49D52
INK, TEAL, JADE, MINT = 0x153F48, 0x14646C, 0x299788, 0x72D8B8
CREAM, CANVAS = 0xFFE7BC, 0xFFFADE
CORAL, RED, CLAY = 0xFF705B, 0xC13B38, 0xE65542
BRONZE, BRASS, GOLD, SUN = 0xA35224, 0xF59425, 0xFFCA48, 0xFFF593


def _tower(name, color, levels):
    # Flat faces centred on the four doors and windows.
    angles = [(k + .5) * pi / 4 for k in range(8)]
    skin(name, color, [[(r*sin(a), y, r*cos(a)) for a in angles] for y, r in levels])


def _arch(width, height):
    return [(-width, 0), (width, 0)] + [
        (width*cos(i*pi/6), height + width*sin(i*pi/6)) for i in range(7)
    ]


def _opening(door):
    # Local coordinates on the battered wall, from the foot of the threshold.
    if door:
        plaque("Oak jamb", OAK, _arch(.144, .275), .044)
        plaque("Round headed door", JADE, _arch(.114, .263), .02, (0, .004, .024))
        for x in [-.058, .058]:
            box("Board seam", TEAL, (x, .16, .035), (.009, .31, .006))
        for h in [.064, .212]:
            plaque("Arrow hinge", INK, [(-.111,-.013),(-.049,-.013),(-.028,0),
                                         (-.049,.013),(-.111,.013)], .009, (0, h, .038))
        lathe("Door knob", GOLD, [(-.013,.018),(.008,.023),(.018,.014)],
              (.071,.144,.045), 7, (pi/2,0,0))
        for w, col, z in [(.061, OAK, .038), (.042, SUN, .046)]:
            plaque("Diamond light", col, [(-w,0),(0,-w),(w,0),(0,w)], .01, (0,.292,z))
    else:
        plaque("Glazing arch", OAK, _arch(.117,.136), .042)
        plaque("Lit glass", GOLD, _arch(.092,.114), .021, (0,.023,.021))
        box("Mullion", CHERRY, (0,.118,.039), (.019,.218,.018))
        box("Transom", CHERRY, (0,.128,.039), (.198,.018,.018))
        box("Sill", TEAL, (0,.003,.026), (.287,.038,.107))


def mill():
    _tower("Footing", OAK, [(0,.491), (.092,.491), (.12,.464)])
    _tower("Salt blue plinth", TEAL, [(.107,.472), (.176,.472), (.2,.441)])
    _tower("Limewashed taper", CREAM, [(.157,.442), (1.21,.338)])
    _tower("Lower tie", CHERRY, [(.697,.409), (.755,.404)])
    _tower("Upper tie", CHERRY, [(1.088,.375), (1.145,.375)])
    _tower("Eave ledge", HONEY, [(1.145,.378), (1.185,.449), (1.219,.449)])
    for i in range(8):
        with move(rot=(0,i*pi/4,0)):
            rail("Corner post", OAK, (.168,.166,.404), (.128,1.147,.316), .049, .052)
            # Opposite diagonals on successive facets make a continuous truss.
            s = 1 if i % 2 else -1
            rail("Truss", CHERRY, (-s*.14,.736,.36), (s*.131,1.11,.323), .045, .039)
            if i%2:
                rail("Raking brace", HONEY, (-.153,.205,.401), (.143,.698,.355), .046, .041)
            elif i == 0:
                with move((0,.192,.409), (-.091,0,0)):
                    _opening(True)
            else:
                with move((0,.338,.392), (-.091,0,0)):
                    _opening(False)
    box("Threshold", HONEY, (0,.135,.483), (.341,.108,.177), .012)
    box("Step", CHERRY, (0,.045,.517), (.414,.09,.258), .015)

    # Courses overlap, with inset shadow lines and individual round tile ends.
    _tower("Soffit", OAK, [(1.2,.39),(1.249,.495)])
    _tower("Tile skirt", RED, [(1.237,.493),(1.321,.439),(1.437,.328)])
    _tower("Middle course", CLAY, [(1.394,.397),(1.44,.386),(1.597,.283)])
    _tower("Cap", CORAL, [(1.553,.317),(1.59,.31),(1.757,.135),(1.779,.068)])
    for i in range(16):
        with move(rot=(0,i*pi/8,0)):
            z=.477 if i%2 else .448
            plaque("Curved pantile", CLAY if i%2 else CORAL,
                   [(-.092,.061),(-.08,-.011),(-.042,-.042),(0,-.049),
                    (.042,-.042),(.08,-.011),(.092,.061)], .035,
                   (0,1.281,z), rot=(-.53,0,0))
    for i in range(8):
        with move(rot=(0,(i+.5)*pi/4,0)):
            tube("Ridge seam", RED, [(0,1.548,.309),(0,1.585,.31),
                                      (0,1.735,.166),(0,1.768,.103)], .015, 5)
    lathe("Gilded roof cap", BRASS, [(1.753,.102),(1.812,.079),(1.828,.04)], sides=8)
    lathe("Finial", GOLD, [(1.806,.031),(1.954,.031),(1.979,.057),(2.035,.006)], sides=8)
    # The forked vane is keyed into the finial above the roof line.
    box("Vane shaft", OAK, (0,1.896,0), (.464,.028,.032))
    plaque("Swallowtail", CLAY, [(-.288,.067),(-.084,.046),(-.084,-.046),
                                 (-.288,-.067),(-.233,0)], .046, (0,1.896,0))
    plaque("Arrow", GOLD, [(0,0),(-.122,.069),(-.107,0),(-.122,-.069)],
           .046, (.295,1.896,0))

    # The fixed bronze bearing stops just behind the moving wheel.
    lathe("Windshaft", OAK, [(.234,.087),(.527,.071),(.573,.046)],
          (0,1.42,0), 8, (pi/2,0,0))
    lathe("Bearing", BRASS, [(.463,.097),(.49,.104),(.514,.081)],
          (0,1.42,0), 10, (pi/2,0,0))


def _canvas(col):
    # Sections run across the sail. A bowed belly turns into a twisted leech.
    rows = [(.211,.095,.018), (.314,.151,.032), (.449,.183,.045),
            (.505,.195,.043), (.576,.212,.034), (.648,.226,.017)]

    def section(row, layer):
        y, w, bulge = row
        return [(x*w, y-(.027*x*x if y>.64 else -.016*x),
                 bulge*sin(x*pi)-x*y*.071+b)
                for x,b in [(0,layer),(.5,layer),(1,layer),
                            (1,-layer),(.5,-layer),(0,-layer)]]

    skin("Wind-filled linen", col, [section(row,.009) for row in rows])
    skin("Sail stripe", CANVAS, [section(row,.013) for row in rows[3:5]])
    rail("Leading spar", OAK, (0,.029,0), (0,.664,0), .034, .038)
    for j in [0,2,5]:
        edge = section(rows[j],.009)[2]
        rail("Batten", HONEY, (0,rows[j][0],-.009), edge, .021, .024)
    tube("Bound leech", CHERRY, [section(row,.009)[2] for row in rows], .009, 4)


def rotor():
    for i in range(4):
        with move(rot=(0,0,i*pi/2)):
            _canvas(MINT if i%2 else CORAL)
    lathe("Oak hub", CHERRY, [(-.05,.099),(-.026,.124),(.051,.124),(.068,.101)],
          sides=10, rot=(pi/2,0,0))
    lathe("Brass boss", GOLD, [(.066,.094),(.095,.074),(.109,.028)],
          sides=10, rot=(pi/2,0,0))
    lathe("Square nut", OAK, [(.107,.033),(.119,.033)], sides=4, rot=(pi/2,0,0))


def _rosette(n, outer, inner):
    return [((outer if i%2==0 else inner)*sin(i*pi/n),
             (outer if i%2==0 else inner)*cos(i*pi/n)) for i in range(2*n)]


def light():
    x=-.316
    # Cast plinth and four fluted gussets. Separate flat foot for level ground.
    with move((x,0,0)):
        lathe("Anchor", INK, [(0,.29),(.056,.29),(.094,.256)], sides=8)
        lathe("Brass moulding", BRASS, [(.092,.258),(.113,.258),(.138,.218)], sides=8)
        lathe("Bell foot", TEAL, [(.132,.222),(.176,.187),(.281,.101),(.482,.085)], sides=8)
        for i in range(4):
            with move(rot=(0,i*pi/2,0)):
                plaque("Cast flute", JADE,
                       [(.082,.128),(.24,.128),(.222,.17),(.171,.2),
                        (.131,.271),(.101,.422),(.074,.45)], .057, bevel=.008)
                lathe("Stud", GOLD, [(.089,.026),(.119,.025),(.134,.017)],
                      (.166,0,.122), 6)
        lathe("Tapered stem", TEAL, [(.412,.087),(.621,.073),(1.476,.059),(1.72,.07)],
              sides=8)
        for h,r in [(.399,.104),(.521,.093),(1.418,.086),(1.619,.092)]:
            lathe("Turned ferrule", BRASS,
                  [(h-.035,r*.84),(h-.021,r),(h+.021,r),(h+.035,r*.84)], sides=8)
        for i in range(4):
            with move(rot=(0,i*pi/2,0)):
                plaque("Lozenge", MINT, [(-.033,.626),(0,.931),(.033,.626),(0,.521)],
                       .019, (0,0,.065))

    # A tapered gooseneck turns back on itself above the suspension eye.
    tube("Forged crook", TEAL,
         [(x,1.598,0),(x,1.752,0),(-.28,1.88,0),(-.198,1.979,0),
          (-.07,2.045,0),(.112,2.08,0),(.256,2.069,0),(.37,2.022,0),
          (.451,1.971,0),(.541,1.971,0),(.582,2.015,0),(.583,2.061,0)],
         [.065,.066,.066,.065,.063,.06,.057,.054,.05,.045,.037,.029], 8)
    lathe("End bud", GOLD, [(2.042,.035),(2.085,.058),(2.163,.004)], (.583,0,0), 8)
    tube("Scroll brace", JADE,
         [(x,1.49,0),(-.207,1.563,0),(-.168,1.653,0),(-.14,1.776,0),
          (-.06,1.881,0),(.045,1.936,0),(.137,1.941,0),(.188,1.903,0),
          (.197,1.841,0),(.158,1.793,0),(.109,1.794,0),(.085,1.825,0)],
         [.049,.042,.039,.036,.035,.034,.031,.029,.027,.025,.024,.02], 6)
    rail("Keystone tie", JADE, (.045,1.93,0), (.049,2.054,0), .044, .048)
    for z in [-.062,.062]:
        plaque("Northstar brooch", GOLD, _rosette(4,.087,.039), .032, (.052,2.061,z))
    lathe("Hanger", BRASS, [(1.852,.039),(1.922,.043),(1.94,.074),
                              (1.983,.058),(2.012,.043)], (.371,0,0), 8)
    lathe("Pivot pin", BRONZE, [(-.064,.043),(.062,.043)], (.371,1.861,0), 8, (pi/2,0,0))


def pendant():
    # The eye rotates about the fixed pin. Front and back are both glazed.
    tube("Suspension eye", GOLD, [(.067*sin(i*pi/6),-.044+.087*cos(i*pi/6),0)
                                  for i in range(-6,7)], .016, 6)
    lathe("Crown", BRONZE, [(-.269,.038),(-.212,.098),(-.173,.063),(-.117,.038)], sides=8)
    lathe("Crown trim", GOLD, [(-.225,.094),(-.203,.103),(-.19,.086)], sides=8)
    center=-.543
    plaque("Star casing", BRONZE, _rosette(5,.325,.181), .163, (0,center,0), bevel=.019)
    for s in [-1,1]:
        plaque("Gilded rim", BRASS, _rosette(5,.311,.171), .039, (0,center,s*.083), bevel=.009)
        # Five mitred glass panels meeting at a raised central inset.
        skin("Amber lens", GOLD, [[(x,center+y,s*z) for x,y in _rosette(5,r,r*.548)]
                                  for r,z in [(.272,.101),(.218,.138)]])
        plaque("Opaline glass", SUN, _rosette(5,.218,.121), .02, (0,center,s*.139), bevel=.008)
        plaque("Glint", CANVAS, _rosette(4,.087,.031), .009, (0,center,s*.152))
