"""Furniture for two. All boards, slipcovers and crockery are separately editable."""
from math import pi
from shapes import box, plaque, lathe, skin, tube, move

walnut, cherry, honey, maple = 0x733C32, 0xAF5836, 0xE89242, 0xFFCA79
sea, jade, mint, foam = 0x145558, 0x248B83, 0x61CCAC, 0x95E6C7
gold, linen, guava, jam = 0xFFB82F, 0xFFF2D2, 0xF05743, 0xAE3037
sides = (-1, 1)
spark = [(0,.104),(.029,.028),(.099,0),(.029,-.028),(0,-.104),
         (-.029,-.028),(-.099,0),(-.029,.028)]


def _mirror(edge):
    """An edge runs clockwise from top centre to bottom centre."""
    return edge + [(-x,y) for x,y in reversed(edge[1:-1])]


def _cushion():
    # A tailored cushion bulges at the cut edges. The smaller upper ring
    # and contrasting welt continue all the way around the back.
    seam = _mirror([(0,-.279),(.262,-.272),(.307,-.241),(.324,-.189),
                    (.329,.051),(.322,.213),(.295,.258),(.24,.274),(0,.279)])
    def panel(name, color, rings):
        skin(name, color, [[(x*scale,h,z*scale) for x,z in seam]
                           for h,scale in rings])
    panel('Sea-green gusset', jade, [(.48,.83),(.498,.963),(.543,1)])
    panel('Cotton welt', linen, [(.542,1.002),(.565,1.002)])
    panel('Mint canvas', mint, [(.564,1),(.606,.947),(.635,.76)])
    for end in sides:
        for row in sides:
            x,z = end*.139, row*.11
            plaque('Quilt dimple', jade, [(a*.39,b*.39) for a,b in spark[::2]],
                   .009, (x,.635,z), rot=(-pi/2,0,0))
            box('Thread', foam, (x,.641,z), (.027,.005,.027), rot=(0,pi/4,0))


def bench():
    # Curved feet widen where the joiner would cut a tenon.
    foot = [(-.087,0),(.081,0),(.079,.08),(.045,.197),(.043,.302),
            (.062,.459),(-.101,.459),(-.108,.31),(-.044,.226),(-.047,.145)]
    apron = _mirror([(0,.478),(.79,.478),(.79,.347),(.579,.347),(.495,.385),
                     (.246,.385),(.145,.364),(0,.329)])
    for s in sides:
        plaque('Skirt with scalloped corners', honey, apron, .075,
               (0,0,.302*s+.015), bevel=.012)
        for side in sides:
            plaque('Swept foot', cherry, [(side*u,h) for u,h in foot],.123,
                   (.688*side,0,.302*s+.015),bevel=.013)
            box('Shoe', walnut, (.688*side,.041,.302*s+.015), (.18,.073,.144))
            box('Apron pin', maple, (.676*side,.41,s*.345+.015),
                (.07,.07,.018), rot=(0,0,pi/4))
        box('Through rail', walnut, (.697*s,.391,.015), (.116,.14,.69),.014)
        box('Seat plank', maple, (0,.461,.033+s*.155), (1.37,.043,.306))
        box('Side tenon', maple, (.762*s,.396,.014), (.022,.069,.119))
        with move((.335*s,0,.039)):
            _cushion()
        # The arm and its bracket are cut in profile, front to back.
        bracket = [(-.339,.724),(-.21,.699),(-.218,.603),(-.169,.531),
                   (-.093,.477),(-.117,.438),(-.32,.438),(-.28,.563)]
        cap = [(-.394,.691),(-.36,.657),(-.265,.668),(-.125,.69),
               (.07,.67),(.311,.661),(.324,.747),(.086,.753),
               (-.145,.778),(-.335,.761),(-.394,.732)]
        with move((s*.728,0,0),(0,pi/2,0)):
            plaque('Knee bracket', cherry, bracket,.114)
            plaque('Shaped armrest', honey, cap,.176,bevel=.017)
            for z in [-.236,.218]:
                box('End-grain plug', walnut, (z,.757 if z<0 else .744,0),
                    (.045,.021,.045),rot=(0,pi/4,0))

    with move((0,.425,-.259),(-.174,0,0)):
        for side in sides:
            box('Raked stile', cherry, (.712*side,.295,0), (.127,.623,.126),.016)
        for i in range(-3,4):
            h = .688 - .016*i*i
            cut = _mirror([(0,h+.031),(.079,h),(.074,h-.106),
                           (.062,.3),(.085,.174),(.085,0),(0,0)])
            plaque('Waisted spindle', maple if i%2 else honey, cut,.071,(i*.18,0,0))
            if i:
                inset = [(x*.285,y*.69) for x,y in spark]
                for side in sides:
                    plaque('Pierced star inlay', cherry, inset,.009,
                           (i*.18,h-.154,side*.036))
        crown = _mirror([(0,.832),(.115,.818),(.315,.737),(.549,.683),
                         (.745,.673),(.791,.631),(.776,.515),(.573,.536),
                         (.371,.585),(.218,.628),(.127,.573),(0,.529)])
        plaque('Sunset crest', cherry, crown,.137,bevel=.015)
        for face in sides:
            plaque('Star mount', sea, [(1.29*x,1.28*y) for x,y in spark],.012,
                   (0,.677,face*.072))
            plaque('Evening star', linen, spark,.012,(0,.677,face*.083))
            for s in sides:
                ray = [(.171,.731),(.332,.682),(.544,.63),(.702,.617),
                       (.674,.586),(.516,.585),(.31,.64),(.202,.674)]
                plaque('Inlaid ray', gold, [(s*x,y) for x,y in ray],.009,
                       (0,0,face*.069))


heart = _mirror([(0,.39),(.32,.68),(.62,.71),(.9,.49),(.91,.11),
                 (.76,-.19),(0,-.91)])


def _cup(side, glaze):
    # Reversing the lathe wall at the rim leaves room for the coffee.
    with move((.405*side,.722,.083*side),(0,-.31,0)):
        lathe('Porcelain saucer', linen,
              [(0,.127),(.012,.162),(.043,.207),(.052,.193),(.021,.127)],
              sides=14)
        lathe('Dipped stoneware', glaze,
              [(.021,.084),(.039,.088),(.059,.114),(.114,.145),(.171,.15),
               (.256,.137),(.256,.119),(.157,.129),(.086,.094)],
              sides=14,smooth=True)
        lathe('Rolled lip', linen, [(.242,.139),(.261,.141),(.265,.118),(.24,.117)],
              sides=14,caps=False)
        lathe('Dark roast', walnut, [(.213,.122),(.226,.123)],sides=14)
        plaque('Milk heart', linen, [(x*.08,y*.08) for x,y in heart],.004,
               (0,.228,0),rot=(-pi/2,0,0))
        grip = [(.134,.208),(.199,.221),(.233,.201),(.241,.167),
                (.23,.127),(.18,.094),(.123,.096)]
        tube('Slipped ear handle', glaze, [(s*side,y,0) for s,y in grip],
             [.034,.025,.021,.023,.024,.026,.034])
        plaque('Gold glaze', gold, [(x*.48,y*.58) for x,y in spark], .019,
               (0,.158,.145))


def _tea_cloth():
    # The embroidered edges follow the cloth over the bullnose of the tabletop.
    box('Strawberry linen', guava, (0,.731,0), (.401,.018,1.177))
    for s in sides:
        box('Selvedge', linen, (.164*s,.741,0), (.019,.005,1.169))
        hem = _mirror([(0,.739),(.2,.739),(.2,.5),(.175,.47),(.144,.463),
                       (.106,.483),(.076,.457),(.041,.438),(0,.432)])
        plaque('Scalloped drop', guava, hem,.02,(0,0,.582*s))
        box('Hem stitch', linen, (0,.516,.593*s), (.393,.015,.005))
        for u in sides:
            box('Fold stitch', linen, (.164*u,.628,.593*s), (.019,.222,.005))
        plaque('Woven heart', linen, [(x*.075,y*.075) for x,y in heart],.006,
               (0,.629,.594*s))


def _sweets():
    with move((0,.739,.272)):
        lathe('Gift plate', linen,
              [(0,.117),(.009,.147),(.032,.181),(.043,.17),(.021,.123)],
              sides=14)
        for y,top,bottom,c in [(.020,.122,.11,honey),(.056,.114,.117,jam),
                               (.073,.129,.123,maple),(.109,.074,.076,guava)]:
            height = .018 if c in (jam,guava) else .037
            skin('Heart shortbread', c,
                 [[(x*r,h,-v*r) for x,v in heart] for h,r in [(y,bottom),(y+height,top)]])
    with move((0,.745,-.214),(0,.39,0)):
        bowl = _mirror([(0,-.104),(.048,-.089),(.067,-.046),(.061,.006),
                        (.033,.041),(0,.051)])
        plaque('Dessert spoon', gold, bowl,.015,(0,.002,.106),rot=(-pi/2,0,0))
        stem = _mirror([(0,.073),(.021,.037),(.016,-.111),(.026,-.181),
                        (.02,-.209),(0,-.218)])
        plaque('Shell handle', gold, stem,.013,rot=(pi/2,0,0))


def table():
    # The two tapered trestles are joined by a wedged through-stretcher.
    arch = _mirror([(0,.621),(.385,.621),(.352,.498),(.235,.429),(.217,.33),
                    (.319,.134),(.393,.076),(.392,.038),(.243,.038),
                    (.099,.227),(0,.262)])
    for s in sides:
        with move((s*.376,0,0),(0,pi/2,0)):
            plaque('Splayed trestle', sea, arch,.136,bevel=.011)
            for end in sides:
                box('Foot', jade, (.323*end,.039,0), (.206,.078,.161),.012)
            box('Table bearer', jade, (0,.568,0), (.893,.103,.163),.014)
            box('Locking wedge', gold, (0,.371,s*.121), (.057,.178,.035))
        box('Apron', jade, (0,.552,s*.321), (.815,.121,.096),.01)
    box('Through-stretcher', honey, (0,.37,0), (1.09,.09,.116),.008)
    shape = _mirror([(0,-.569),(.445,-.569),(.546,-.539),(.648,-.447),
                     (.695,-.296),(.701,0),(.695,.296),(.648,.447),
                     (.546,.539),(.445,.569),(0,.569)])
    def edge(name, color, profile):
        skin(name,color,[[(x*s,y,z*s) for x,z in shape] for y,s in profile])
    edge('Carved chamfer', cherry, [(.589,.88),(.609,.966),(.636,.994)])
    edge('Honey band', honey, [(.636,.994),(.685,1)])
    edge('Maple top', maple, [(.684,1),(.722,.97)])
    _tea_cloth()
    _cup(-1,guava)
    _cup(1,jade)
    _sweets()
