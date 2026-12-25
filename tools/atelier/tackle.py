"""Pond tackle, sized to a common grip and a gimballed landing-net head."""
from math import sin, cos, pi, tau
from shapes import lathe, tube, move

ink=0x15374c
sea=0x16858a
mint=0x68daba
brass=0xffb64b
oak=0x995335
maple=0xf2b769
red=0xeb5346
cream=0xffefc8
cork=0xe0a873
grain=0xb9793f
ax=(pi/2,0,0)

def _grip():
    # One turned cork handle: a fat end knob, a waist for the palm and a swell
    # in front of the thumb, so no two parts meet in a step.
    lathe('Cork grip',cork,[(-.262,.03),(-.255,.052),(-.232,.066),(-.2,.064),(-.165,.05),(-.1,.047),
                           (-.03,.052),(.05,.054),(.115,.049),(.17,.052),(.2,.047),(.215,.036)],sides=16,rot=ax)
    for z,r in [(-.165,.0515),(-.07,.0505),(.03,.0545),(.115,.0502)]:
        lathe('Cork seam',grain,[(z-.004,r-.002),(z,r+.0012),(z+.004,r-.002)],sides=16,rot=ax,caps=False)
    lathe('End cap',oak,[(-.284,.018),(-.281,.034),(-.268,.047),(-.25,.053)],sides=16,rot=ax)

def reel():
    _grip()
    lathe('Winding check',brass,[(.196,.044),(.202,.052),(.216,.052),(.232,.042),(.24,.036)],sides=16,rot=ax)
    lathe('Fore wrap',red,[(.236,.041),(.243,.0465),(.276,.0455),(.283,.04)],sides=14,rot=ax)
    # The reel hangs under the seat on a curved foot, the crank to the right.
    tube('Reel foot',ink,[(0,-.044,.09),(0,-.062,.062),(0,-.086,.035),(0,-.1,.0),(0,-.086,-.035),(0,-.058,-.06)],
         [.014,.02,.026,.028,.024,.014],8)
    for z in (-.055,.085):
        lathe('Seat band',brass,[(z-.017,.052),(z-.012,.0605),(z+.012,.0605),(z+.017,.052)],sides=16,rot=ax)
    with move((0,-.168,-.002),(0,0,pi/2)):
        for s in (-1,1):
            lathe('Side plate',red,[(.05*s,.03),(.05*s,.09),(.056*s,.101),(.068*s,.104),(.079*s,.098),(.088*s,.074),(.092*s,.03)],sides=20)
            lathe('Plate rim',brass,[(.0465*s,.094),(.052*s,.1055),(.06*s,.1065),(.065*s,.1)],sides=20,caps=False)
        lathe('Line',cream,[(-.05,.07),(-.032,.077),(0,.079),(.032,.077),(.05,.07)],sides=16)
        lathe('Hub',brass,[(-.09,.036),(-.1,.034),(-.106,.024),(-.107,.008)],sides=12)
        tube('Crank',brass,[(0,-.098,0),(0,-.12,.004),(.02,-.128,.018),(.062,-.128,.05)],[.015,.015,.014,.013],8)
        with move((.062,0,.05)):
            lathe('Crank knob',oak,[(-.122,.012),(-.132,.022),(-.152,.029),(-.172,.026),(-.182,.012)],sides=12)

def handle():
    _grip()
    # Bamboo swells a little at every node.
    rows=[(.19,.038)]
    for z in (.41,.64,.86):
        rows+=[(z-.05,.0335),(z-.012,.0365),(z,.039),(z+.012,.0365),(z+.05,.033)]
    rows+=[(1.0,.034),(1.11,.04)]
    lathe('Bamboo pole',maple,rows,sides=14,rot=ax)
    for z in (.41,.64,.86):
        lathe('Node',grain,[(z-.004,.038),(z,.0402),(z+.004,.038)],sides=14,rot=ax,caps=False)
    lathe('Yoke',sea,[(.985,.034),(1.0,.046),(1.05,.055),(1.11,.054),(1.15,.044),(1.17,.02)],sides=14,rot=ax)
    lathe('Yoke band',brass,[(1.0,.046),(1.008,.054),(1.028,.057),(1.036,.052)],sides=14,rot=ax,caps=False)
    for side in [-1,1]:
        tube('Fork',sea,[(0,0,1.09),(.05*side,0,1.128),(.1*side,0,1.156),(.158*side,0,1.18)],
             [.04,.035,.031,.026],10)
    tube('Wrist loop',red,[(0,0,-.262),(.034,-.03,-.292),(.05,-.08,-.33),(.034,-.125,-.352),(0,-.14,-.356),
                            (-.034,-.125,-.352),(-.05,-.08,-.33),(-.034,-.03,-.292),(0,0,-.262)],.011,7)

def _ring(a,r=1):
    # The far edge is broad, with a tighter curve at the yoke.
    return .464*sin(a)*r*(1+.13*cos(a)), .438*cos(a)*r

def rim():
    # A steamed wooden hoop, bound to the netting with cord.
    tube('Bent hoop',sea,[(x,0,z) for x,z in [_ring(tau*i/40) for i in range(41)]],.036,10)
    for j in range(16):
        x,z=_ring(tau*j/16)
        with move((x,0,z),(0,tau*j/16,0)):
            tube('Binding',cream,[(0,.041*cos(a),.041*sin(a)) for a in [tau*k/10 for k in range(11)]],.0085,6)

def lace():
    # Two opposed sets of threads tied into a cupped diamond lattice.
    for direction in (-1,1):
        for j in range(16):
            path=[]
            for i,(r,h) in enumerate([(1,0),(.98,-.118),(.9,-.248),(.742,-.352),(.527,-.421),(.288,-.462),(.07,-.475)]):
                x,z=_ring(tau*(j+.5*direction*i)/16,r)
                path.append((x,h,z))
            tube('Knotted linen',0xfff7d8 if direction==1 else 0xbef5e9,path,.0095,5)
    lathe('Closure',mint,[(-.49,.021),(-.482,.04),(-.467,.046),(-.455,.03)],sides=12)
