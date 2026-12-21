"""Pond tackle, sized to a common grip and a gimballed landing-net head."""
from math import sin, cos, pi, tau
from shapes import box, lathe, tube, plaque, move

ink=0x15374c
sea=0x16858a
mint=0x68daba
brass=0xffb64b
oak=0x995335
maple=0xf2b769
red=0xeb5346
cream=0xffefc8
ax=(pi/2,0,0)

def _grip():
    lathe('Cork grip',oak,[(-.194,.024),(-.178,.06),(-.145,.057),(-.067,.05),
                           (.105,.054),(.153,.063),(.184,.051)],rot=ax,smooth=True)
    for j in range(6):
        lathe('Spiral wrap',sea if j%2 else ink,[(-.019,.058),(.019,.058)],
              (0,0,j*.039-.104),10,(pi/2-.14,0,0))
    for z in [-.156,.149]:
        lathe('Ferrule',brass,[(-.018,.057),(-.012,.066),(.012,.066),(.019,.055)],
              (0,0,z),10,ax)

def reel():
    _grip()
    lathe('Butt',ink,[(-.284,.044),(-.272,.063),(-.23,.064),(-.17,.048)],rot=ax)
    lathe('Fore grip',sea,[(.132,.052),(.219,.044),(.267,.029)],rot=ax)
    # Offset the reel to keep its folding crank clear of the thumb.
    box('Reel foot',ink,(-.05,-.058,-.132),(.039,.123,.066),.01)
    with move((-.071,-.136,-.14),(0,0,pi/2)):
        lathe('Spool',red,[(-.059,.084),(-.039,.111),(-.021,.11),(-.014,.079),
                            (.043,.081),(.052,.107),(.074,.101),(.087,.078)],sides=16)
        lathe('Winding',cream,[(-.014,.087),(.048,.087)],sides=16)
        lathe('Axle',ink,[(.082,.065),(.099,.049),(.106,.023)])
        for i in range(5):
            a=tau*i/5
            lathe('Rivet',brass,[(.084,.011),(.091,.012)],(.068*sin(a),0,.068*cos(a)),6)
        tube('Winder',brass,[(0,.099,0),(0,.12,0),(.058,.123,-.044),(.058,.147,-.044)],.012)
        lathe('Thumb wheel',oak,[(.139,.02),(.171,.022),(.184,.018)],(.058,0,-.044),8)

def handle():
    _grip()
    lathe('Tapered bamboo',maple,[(.15,.05),(.21,.04),(.676,.033),(.973,.031),(1.12,.047)],rot=ax)
    for z in [.209,.647,.96]:
        lathe('Binding',ink,[(-.022,.041),(.024,.041)],(0,0,z),9,ax)
        lathe('Thread',brass,[(-.007,.043),(.007,.043)],(0,0,z),9,ax)
    lathe('Yoke',sea,[(.988,.044),(1.067,.065),(1.145,.062),(1.18,.039)],rot=ax)
    for side in [-1,1]:
        tube('Fork',brass,[(0,0,1.081),(.064*side,0,1.142),(.153*side,0,1.182)],
             [.034,.031,.022],8)
    # A small hanging cord tied into the end cap.
    tube('Wrist loop',red,[(0,0,-.179),(.057,-.052,-.243),(.027,-.13,-.287),
                            (-.027,-.13,-.287),(-.057,-.052,-.243),(0,0,-.179)],.013)

def _ring(a,r=1):
    # The far edge is broad, with a tighter curve at the yoke.
    return .464*sin(a)*r*(1+.13*cos(a)), .438*cos(a)*r

def rim():
    for y,c,r,rad in [(0,sea,1,.037),(.023,brass,1,.017),(-.022,ink,.996,.019)]:
        tube('Laminated rim',c,[(x,y,z) for x,z in [_ring(tau*i/32,r) for i in range(33)]],rad)
    for j in range(16):
        x,z=_ring(tau*j/16)
        with move((x,0,z),(0,tau*j/16,0)):
            tube('Knot',cream,[(0,.036,.018),(0,.005,.047),(0,-.043,.028),(0,-.052,-.012),(0,0,-.04),(0,.039,-.014),(0,.036,.018)],.009,4)

def lace():
    # Two opposed sets of threads tied into a cupped diamond lattice.
    for direction in (-1,1):
        for j in range(16):
            path=[]
            for i,(r,h) in enumerate([(1,0),(.98,-.118),(.9,-.248),(.742,-.352),(.527,-.421),(.288,-.462),(.07,-.475)]):
                x,z=_ring(tau*(j+.5*direction*i)/16,r)
                path.append((x,h,z))
            tube('Knotted linen',0xfff7d8 if direction==1 else 0xbef5e9,path,.0095,4)
    lathe('Closure',mint,[(-.49,.021),(-.482,.045),(-.467,.046)],sides=9)
