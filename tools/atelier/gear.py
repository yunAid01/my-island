"""Every rod handle, reel, line spool, float and bait in the fishing shop.

Handles and reels share the frame of the old one-piece reel: +Z runs along the
rod, the palm closes at the origin and the reel hangs below. Each step up in
price changes the outline, not only the paint."""
from math import sin, cos, pi, tau
from shapes import lathe, tube, skin, move, plaque

ink=0x15374c; brass=0xffb64b; gold=0xffcf5c; oak=0x995335; red=0xeb5346; cream=0xffefc8
cork=0xe0a873; grain=0xb9793f; steel=0xc9d8e0; pearl=0xfff3ec
ax=(pi/2,0,0)

def turned(name,color,rows,sides=16,caps=True):
    lathe(name,color,rows,sides=sides,rot=ax,caps=caps)

def band(z,r,color=brass,w=.011,lift=.006):
    turned('Band',color,[(z-w,r),(z-w*.6,r+lift),(z+w*.6,r+lift),(z+w,r)])

def seat(color=brass,r=.0525):
    for z in (-.055,.085):
        turned('Seat band',color,[(z-.017,r-.001),(z-.012,r+.008),(z+.012,r+.008),(z+.017,r-.001)])

def cord(color,a,b,r,turns,width=.0075):
    # One continuous wrap, so the handle reads as bound by hand.
    n=turns*10
    tube('Cord',color,[(r*cos(tau*turns*i/n),r*sin(tau*turns*i/n),a+(b-a)*i/n) for i in range(n+1)],width,5)

def star(name,color,r,depth,center=(0,0,0),rot=(0,0,0),points=5,inner=.52):
    plaque(name,color,[(r*(1 if i%2==0 else inner)*sin(pi*i/points),r*(1 if i%2==0 else inner)*cos(pi*i/points)) for i in range(points*2)],depth,center,depth*.3,rot)

# Handles -----------------------------------------------------------------
def grip_basic():
    turned('Cork grip',cork,[(-.262,.03),(-.255,.052),(-.232,.066),(-.2,.064),(-.165,.05),(-.1,.047),
                            (-.03,.052),(.05,.054),(.115,.049),(.17,.052),(.2,.047),(.215,.036)])
    for z,r in [(-.165,.0515),(-.07,.0505),(.03,.0545),(.115,.0502)]:
        turned('Cork seam',grain,[(z-.004,r-.002),(z,r+.0012),(z+.004,r-.002)],caps=False)
    turned('End cap',oak,[(-.284,.018),(-.281,.034),(-.268,.047),(-.25,.053)])
    turned('Winding check',brass,[(.196,.044),(.202,.052),(.216,.052),(.232,.042),(.24,.036)])
    turned('Fore wrap',red,[(.236,.041),(.243,.0465),(.276,.0455),(.283,.04)],14)
    seat()

def grip_river():
    # Pale ash with a wave rolled into it and a teal cord for the palm.
    turned('Ash grip',0xf0d6a6,[(-.29,.02),(-.283,.043),(-.262,.056),(-.236,.05),(-.21,.043),(-.18,.05),(-.15,.0555),
                               (-.12,.05),(-.09,.047),(0,.047),(.11,.047),(.14,.052),(.17,.056),(.2,.05),(.224,.04)])
    cord(0x3b9d9a,-.036,.066,.0475,7)
    band(-.21,.0425,0x6fc3b4);band(.226,.041,0x3b9d9a,.013)
    seat(0x3b9d9a)

def grip_willow():
    # A slim, long handle bound in green, closed by a folded leaf.
    turned('Willow grip',0x7a9b4d,[(-.27,.026),(-.25,.041),(-.2,.047),(-.1,.044),(0,.046),(.1,.045),(.2,.05),(.25,.044),(.29,.036)])
    cord(0xd9e3a0,-.225,-.085,.0465,8,.006);cord(0xd9e3a0,.115,.215,.0475,6,.006)
    for s in (-1,1):
        rows=[]
        for i in range(9):
            u=i/8;w=.052*sin(pi*min(1,u*.93+.05))**.8+.002;y=.03*sin(pi*u)*s
            z=-.262-.13*u
            rows.append([(-w,y*.3+s*.004,z),(0,y+s*.012,z),(w,y*.3+s*.004,z),(0,y*.5-s*.004,z)])
        skin('Leaf butt',0x9cc45a if s>0 else 0x6f9a45,rows,smooth=True)
    band(.292,.037,0xe9c25a,.012)
    seat(0xe9c25a,.05)

def grip_ocean():
    # Split grip: two navy foams with the bare blank showing between them.
    turned('Bare blank',0x2f7fb8,[(-.24,.031),(.27,.031)],14)
    turned('Rear foam',0x17466f,[(-.268,.03),(-.262,.05),(-.236,.06),(-.2,.056),(-.166,.044),(-.158,.032)])
    turned('Palm foam',0x17466f,[(-.106,.032),(-.098,.047),(-.06,.053),(.03,.054),(.1,.051),(.165,.056),(.2,.048),(.21,.033)])
    for z in (-.158,-.106,.212):band(z,.034,steel,.01,.008)
    turned('Rubber butt',0xf1794b,[(-.292,.016),(-.288,.037),(-.274,.051),(-.262,.051)])
    for z in (-.04,.0,.04,):turned('Palm ridge',0x3f86bb,[(z-.006,.0525),(z,.0565),(z+.006,.0525)],caps=False)
    seat(steel,.0535)

def grip_coral():
    # Lacquered handle with a branching coral pommel and pearl rings.
    turned('Coral grip',0xef8a72,[(-.255,.034),(-.24,.049),(-.205,.056),(-.16,.05),(-.1,.046),(-.03,.051),(.05,.053),(.12,.048),(.19,.055),(.225,.049),(.245,.036)])
    for a,l,b in [(.3,.12,.5),(2.4,.1,.62),(4.4,.11,.55),(5.5,.075,.75)]:
        x,y=cos(a),sin(a)
        tube('Coral branch',0xf9b49a,[(0,0,-.245),(x*.02,y*.02,-.245-l*.4),(x*l*b*.7,y*l*b*.7,-.245-l*.75),(x*l*b,y*l*b,-.25-l)],[.021,.019,.015,.0095],8)
        lathe('Coral tip',0xfff0e2,[(-.012,.004),(-.006,.0115),(.004,.0125),(.012,.005)],(x*l*b,y*l*b,-.25-l),8)
    for z,r in [(-.185,.0545),(.155,.0515)]:
        for i in range(10):
            a=tau*i/10
            lathe('Seed pearl',pearl,[(-.0085,.002),(-.004,.0082),(.004,.0082),(.0085,.002)],(cos(a)*r,sin(a)*r,z),8)
    band(.246,.038,gold,.012);seat(gold)

def grip_star():
    # Twilight lacquer, a fluted palm and a gold star for a pommel.
    n=20;rows=[]
    for z,r in [(-.262,.03),(-.25,.046),(-.2,.054),(-.14,.049),(-.05,.05),(.05,.053),(.13,.05),(.2,.055),(.232,.046),(.25,.036)]:
        rows.append([(cos(tau*i/n)*r*(1.045 if i%2 else .965),sin(tau*i/n)*r*(1.045 if i%2 else .965),z) for i in range(n)])
    skin('Fluted grip',0x7d62bd,rows,smooth=True)
    for z,r in [(-.232,.05),(-.12,.0495),(.135,.0505),(.236,.044)]:band(z,r,gold,.0095,.008)
    turned('Star stem',gold,[(-.292,.016),(-.28,.026),(-.262,.034)])
    star('Star pommel',gold,.088,.036,(0,0,-.345),(pi/2,0,0))
    for i in range(5):
        a=tau*i/5+.3
        star('Inlaid star',0xfff1b0,.0155,.007,(cos(a)*.0555,sin(a)*.0555,-.18),(0,pi/2,0))
    seat(gold)

def grip_comet():
    # Midnight lacquer with a silver comet winding up it and a crescent pommel.
    turned('Night grip',0x25306b,[(-.27,.03),(-.256,.047),(-.21,.059),(-.15,.052),(-.08,.047),(0,.053),(.07,.054),(.13,.048),(.2,.058),(.25,.052),(.28,.037)],20)
    def around(z):
        t=[(-.27,.03),(-.21,.059),(-.15,.052),(-.08,.047),(0,.053),(.07,.054),(.13,.048),(.2,.058),(.28,.037)]
        for (a,r),(b,q) in zip(t,t[1:]):
            if a<=z<=b:return r+(q-r)*(z-a)/(b-a)
        return .04
    n=40
    for k,c in enumerate([0xdfe9ff,0x7fd0ee]):
        pts=[];radii=[]
        for i in range(n+1):
            u=i/n;z=-.235+.49*u;a=tau*(2.2*u+.5*k);r=around(z)+.001
            pts.append((cos(a)*r,sin(a)*r,z));radii.append(.0022+.0068*u)
        tube('Comet trail',c,pts,radii,6)
        lathe('Comet head',0xfff3b8 if k==0 else 0xc9f6ff,[(-.014,.003),(-.007,.0135),(.007,.0135),(.014,.003)],pts[-1],10)
    # The moon holds a small bright planet.
    arc=[(.066*sin(a),0,-.335+.066*cos(a)) for a in [-.35-(tau-1.5)*i/22 for i in range(23)]]
    tube('Crescent',0xf4e3a1,arc,[.004+.021*sin(pi*i/22) for i in range(23)],9)
    turned('Moon stem',steel,[(-.297,.012),(-.285,.026),(-.268,.034)])
    lathe('Planet',0x74d6f0,[(-.024,.004),(-.017,.017),(0,.0245),(.017,.017),(.024,.004)],(0,0,-.34),14)
    band(.283,.039,steel,.013,.008);band(-.2,.0585,steel,.007,.005);seat(steel,.054)

# Reels --------------------------------------------------------------------
def foot(color=ink):
    tube('Reel foot',color,[(0,-.044,.09),(0,-.062,.062),(0,-.086,.035),(0,-.1,.0),(0,-.086,-.035),(0,-.058,-.06)],
         [.014,.02,.026,.028,.024,.014],8)

def crank(arm,knob,x=.0,double=False,reach=.062):
    tube('Crank',arm,[(0,-.098,0),(0,-.12,.004),(.02,-.128,.018),(reach,-.128,.05)],[.015,.015,.014,.013],8)
    ends=[(reach,.05)]
    if double:
        tube('Crank',arm,[(0,-.12,.004),(-.02,-.128,-.018),(-reach,-.128,-.05)],[.014,.014,.013],8);ends.append((-reach,-.05))
    for a,b in ends:
        lathe('Crank knob',knob,[(-.122,.012),(-.132,.022),(-.152,.029),(-.172,.026),(-.182,.012)],(a,0,b),12)

def reel_basic():
    foot()
    with move((0,-.168,-.002),(0,0,pi/2)):
        for s in (-1,1):
            lathe('Side plate',red,[(.05*s,.03),(.05*s,.09),(.056*s,.101),(.068*s,.104),(.079*s,.098),(.088*s,.074),(.092*s,.03)],sides=20)
            lathe('Plate rim',brass,[(.0465*s,.094),(.052*s,.1055),(.06*s,.1065),(.065*s,.1)],sides=20,caps=False)
        lathe('Line',cream,[(-.05,.07),(-.032,.077),(0,.079),(.032,.077),(.05,.07)],sides=16)
        lathe('Hub',brass,[(-.09,.036),(-.1,.034),(-.106,.024),(-.107,.008)],sides=12)
        lathe('Plate boss',brass,[(.09,.036),(.1,.034),(.106,.024),(.107,.008)],sides=12)
        for i in range(6):
            a=tau*i/6
            lathe('Rivet',brass,[(.078,.011),(.088,.0095),(.0915,.003)],(.073*sin(a),0,.073*cos(a)),8)
        crank(brass,oak)

def reel_bronze():
    # A broad centre-pin wheel: spokes and gaps, turned like a clock.
    b=0xc98644;d=0x8f5a34
    foot(d)
    with move((0,-.19,-.002),(0,0,pi/2)):
        lathe('Back plate',d,[(.03,.02),(.03,.108),(.036,.12),(.05,.122),(.058,.11),(.062,.03)],sides=24)
        for x in (-.045,.024):
            tube('Wheel rim',b,[(.114*sin(tau*i/28),x,.114*cos(tau*i/28)) for i in range(29)],.0125,8)
        lathe('Line',cream,[(-.036,.074),(-.02,.081),(.004,.081),(.022,.074)],sides=18)
        for i in range(6):
            a=tau*i/6
            tube('Spoke',b,[(.022*sin(a),-.049,.022*cos(a)),(.07*sin(a),-.054,.07*cos(a)),(.114*sin(a),-.045,.114*cos(a))],[.012,.0085,.0105],7)
        lathe('Back ring',b,[(.056,.093),(.063,.09),(.064,.08),(.058,.076)],sides=24,caps=False)
        lathe('Back boss',brass,[(.058,.034),(.068,.031),(.073,.018),(.074,.005)],sides=14)
        for i in range(6):
            a=tau*i/6
            tube('Back rib',b,[(.03*sin(a),.06,.03*cos(a)),(.08*sin(a),.06,.08*cos(a))],[.009,.006],6)
        lathe('Hub',brass,[(-.05,.03),(-.066,.028),(-.074,.016),(-.076,.004)],sides=14)
        lathe('Hub back',b,[(-.052,.026),(-.036,.034)],sides=14)
        for a in (.7,.7+pi):
            lathe('Turned knob',oak,[(-.05,.009),(-.066,.012),(-.082,.02),(-.1,.022),(-.112,.012)],(.112*sin(a),0,.112*cos(a)),10)

def spinner(body,trim,rotor,line,knob,scale=1.,double=False):
    # A fixed-spool reel: the spool faces the tip and a wire bail loops over it.
    tube('Reel stem',body,[(0,-.05,.05),(0,-.058,-.005),(0,-.095,-.02),(0,-.15,-.025),(0,-.2,-.02)],[.012,.021,.02,.024,.03],10)
    with move((0,-.215,0),(pi/2,0,0)):
        s=scale
        lathe('Gear house',body,[(-.115*s,.012),(-.107*s,.036*s),(-.08*s,.056*s),(-.03*s,.062*s),(.0,.054*s)],sides=18)
        lathe('Rotor',rotor,[(-.006,.045*s),(.0,.074*s),(.018,.082*s),(.045,.078*s),(.052,.05*s)],sides=22)
        lathe('Spool lip',trim,[(.05,.05*s),(.054,.071*s),(.062,.071*s),(.066,.056*s)],sides=22)
        lathe('Line',line,[(.064,.055*s),(.072,.0605*s),(.098,.0605*s),(.106,.055*s)],sides=20)
        lathe('Spool face',trim,[(.104,.055*s),(.108,.069*s),(.118,.071*s),(.127,.06*s),(.13,.032*s)],sides=22)
        lathe('Drag knob',body,[(.128,.03*s),(.142,.029*s),(.149,.02*s),(.15,.004)],sides=14)
        for e in (-1,1):
            tube('Bail arm',rotor,[(e*.078*s,.02,0),(e*.094*s,.05,0),(e*.093*s,.085,0)],[.015,.0125,.0105],8)
        tube('Bail wire',steel,[(-.093*s*cos(pi*i/14),.085+.032*sin(pi*i/14),-.093*s*sin(pi*i/14)) for i in range(15)],.0062,6)
        for e in ((1,-1) if double else (1,)):
            tube('Handle',trim,[(e*.05*s,-.045,0),(e*.105*s,-.045,0),(e*.122*s,-.05,.012*e),(e*.128*s,-.1,.05*e)],[.014,.0115,.0115,.0095],8)
            with move((e*.128*s,-.1,.05*e),(0,0,-e*pi/2)):
                lathe('Knob',knob,[(-.004,.009),(.006,.02),(.028,.026),(.047,.022),(.055,.008)],sides=12)

def reel_silver():
    spinner(0xb9cdd6,0xe9f3f6,0x6d8b9b,0xd9f4ff,0x33505f)

def reel_master():
    spinner(0x274a86,gold,0x1a2f5c,0xffe48c,0xc8463d,1.14,True)
    for e in (-1,1):
        star('Master star',gold,.034,.012,(e*.07,-.215,-.062),(0,pi/2,0))
    with move((0,-.215,.151),(0,0,0)):star('Drag star',gold,.028,.012)

# Lines: the same reel of thread, wound finer and finer ---------------------
def spool(flange,edge,wound,ridge,core,kind):
    with move((0,.115,0)):
        for s in (-1,1):
            lathe('Flange',flange,[(s*.078,.03),(s*.078,.108),(s*.084,.12),(s*.096,.122),(s*.105,.112),(s*.107,.04),(s*.1,.032)],sides=24)
            lathe('Flange edge',edge,[(s*.081,.1165),(s*.087,.1245),(s*.094,.1245),(s*.1,.1165)],sides=24,caps=False)
        lathe('Wound line',wound,[(-.08,.09),(-.06,.097),(0,.099),(.06,.097),(.08,.09)],sides=24)
        turns={0:7,1:10,2:9,3:11}[kind];n=turns*12
        for k in range(2 if kind==2 else 1):
            tube('Winding',ridge,[(.099*cos(tau*turns*i/n+pi*k),-.07+.14*i/n,.099*sin(tau*turns*i/n+pi*k)) for i in range(n+1)],[.0085,.0048,.0062,.0052][kind],4)
        lathe('Core',core,[(.1,.034),(.109,.03),(.111,.008)],sides=14)
        tube('Loose end',ridge,[(.098,.04,.02),(.126,.03,.05),(.15,-.03,.058),(.158,-.09,.05),(.185,-.111,.062)],[.006]*5,5)

def spool_basic():
    spool(0xc58f5a,0x9a673c,0xfff1cf,0xe9d3a2,oak,0)

def spool_clear():
    spool(0xeaf8fb,0x7cc4d8,0xbfe8f2,0xeafcff,0x5aaac4,1)

def spool_braid():
    spool(0x2f4a54,0xf08a4b,0x4fae8c,0xf5d36b,0xf08a4b,2)

def spool_stardust():
    spool(0x3b3a86,gold,0xffe9a3,0xffffff,gold,3)
    star('Spool star',gold,.056,.014,(0,.226,0),(-pi/2,0,0))

# Floats -------------------------------------------------------------------
def stick(color,tip,top=.33,r=.0125,base=.13):
    lathe('Antenna',color,[(base,r*1.7),(base+.03,r*1.15),(top-.03,r)],sides=10)
    lathe('Antenna tip',tip,[(top-.045,.006),(top-.034,.026),(top-.012,.034),(top+.01,.027),(top+.022,.006)],sides=12)

def float_basic():
    belly=[(-.17,.012),(-.15,.045),(-.11,.083),(-.055,.112),(0,.122)]
    lathe('White belly',0xfff7e4,belly,sides=22);lathe('Stripe',0xfff7e4,[(0,.122),(.018,.1225)],sides=22,caps=False)
    lathe('Red cap',red,[(.018,.1225),(.022,.1245),(.06,.115),(.1,.088),(.128,.052),(.14,.02)],sides=22)
    lathe('Water ring',ink,[(.0,.1225),(.004,.127),(.018,.127),(.022,.1235)],sides=22,caps=False)
    tube('Line eye',brass,[(.018*sin(tau*i/10),-.183+.018*cos(tau*i/10),0) for i in range(11)],.0055,6)
    stick(ink,gold)

def float_leaf():
    # A floating lily pad, notched and cupped, with a bud standing on it.
    n=30;rows=[]
    def rim(i,r,lift,drop):
        a=.24+(tau-.48)*i/(n-1);wave=1+.035*sin(5*a)
        return (sin(a)*r*wave,.012+lift+.012*sin(5*a)*r/.2-drop,cos(a)*r*wave)
    rows=[[rim(i,r,l,0) for i in range(n)]+[rim(i,r,l,.016) for i in reversed(range(n))] for r,l in [(.012,.0),(.09,.003),(.16,.014),(.205,.043)]]
    skin('Lily pad',0x5fb05c,rows,smooth=True)
    for k in range(9):
        a=.5+(tau-1)*k/8
        tube('Leaf vein',0xb6dc82,[(sin(a)*r,.019+l,cos(a)*r) for r,l in [(.015,.0),(.09,.003),(.16,.015),(.192,.036)]],[.0055,.0048,.0036,.002],5)
    lathe('Cork body',0xe8c48d,[(-.165,.01),(-.14,.034),(-.09,.056),(-.04,.06),(.005,.045)],sides=16)
    lathe('Body band',0x3f8350,[(-.1,.0535),(-.094,.0605),(-.076,.062),(-.07,.0585)],sides=16,caps=False)
    for ring_,count,h,w,out,c in [(0,6,.105,.036,.062,0xf7a5bd),(1,5,.125,.034,.03,0xfbc7d5)]:
        for k in range(count):
            with move((0,.018,0),(0,tau*k/count+ring_*.5,0)):
                rows=[]
                for i in range(8):
                    u=i/7;wide=w*sin(pi*min(.97,u*.86+.12))**.75;z=.012+out*sin(u*pi*.62);y=h*u
                    rows.append([(-wide,y,z-.008*(1-u)),(0,y,z+.009),(wide,y,z-.008*(1-u)),(0,y,z-.004)])
                skin('Lotus petal',c,rows,smooth=True)
    lathe('Lotus heart',gold,[(.03,.018),(.075,.024),(.09,.02),(.094,.005)],sides=12)
    tube('Line eye',brass,[(.016*sin(tau*i/10),-.176+.016*cos(tau*i/10),0) for i in range(11)],.005,6)

def float_lantern():
    # A paper moon lantern: soft ribs, lacquer caps, a tassel under water.
    prof=[]
    for i in range(29):
        u=i/28;y=-.115+.24*u;r=.052+.083*sin(pi*u)**.72
        prof.append((y,r*(1+.022*cos(tau*u*7))))
    lathe('Paper lantern',0xffc65a,prof,sides=24)
    for i in range(1,7):
        u=i/7;r=.052+.083*sin(pi*u)**.72
        lathe('Bamboo rib',0xe08a38,[(-.115+.24*u-.004,r+.0005),(-.115+.24*u,r+.0045),(-.115+.24*u+.004,r+.0005)],sides=24,caps=False)
    for s,y in ((-1,-.115),(1,.125)):
        lathe('Lacquer cap',0x8d3b35,[(y-.004*s,.062),(y+.006*s,.066),(y+.022*s,.056),(y+.03*s,.03),(y+.033*s,.008)],sides=18)
    # A crescent on the paper faces both ways.
    for s in (-1,1):
        pts=[(.05*sin(a),.012+.05*cos(a),s*.1385) for a in [.6+(tau-1.7)*i/14 for i in range(15)]]
        tube('Moon crest',0xfff6cf,pts,[.002+.0125*sin(pi*i/14) for i in range(15)],6)
    tube('Tassel cord',0xc8463d,[(0,-.145,0),(0,-.175,0)],.006,6)
    lathe('Tassel',0xe35a4b,[(-.245,.026),(-.2,.021),(-.182,.018),(-.17,.008)],sides=10)
    stick(0x8d3b35,0xfff0a8,.33,.011,.15)

def float_pearl():
    # A scallop opens round a pearl; a small star rides on the antenna.
    ribs=9;n=ribs*4+1
    def shell(sign,tilt,color,edge):
        rows=[]
        for k in range(9):
            u=k/8;row=[]
            for i in range(n):
                a=-1.32+2.64*i/(n-1);r=.185*u*(1+.05*cos(ribs*tau*i/(n-1))*u);cup=.085*sin(pi*min(1,u*.62))
                row.append((sin(a)*r,cup*1.0+.007*cos(ribs*tau*i/(n-1))*u,cos(a)*r))
            rows.append(row+[(x,y-.013,z) for x,y,z in reversed(row)])
        with move((0,-.02,-.1),(tilt,0,0 if sign>0 else pi)):
            skin('Scallop',color,rows,smooth=True)
    shell(1,-.95,0xc3aef0,0)
    shell(-1,.1,0xa993e4,0)
    lathe('Hinge',gold,[(-.045,.006),(-.036,.02),(.036,.02),(.045,.006)],(0,-.02,-.1),10,(0,0,pi/2))
    lathe('Great pearl',0xfff6f3,[(-.072,.006),(-.062,.037),(-.036,.063),(0,.073),(.036,.063),(.062,.037),(.072,.006)],(0,.035,.004),20)
    lathe('Weighted keel',0x7f69c9,[(-.185,.008),(-.16,.028),(-.12,.045),(-.09,.03)],sides=14)
    tube('Antenna',gold,[(0,.03,-.115),(0,.16,-.13),(0,.27,-.08)],[.011,.009,.007],8)
    star('Star tip',0xffe27a,.05,.02,(0,.31,-.065))

# Baits, threaded on one hook -----------------------------------------------
def hook(top=.085):
    r=.036
    pts=[(0,top,0),(0,.02,0),(0,-.035,0)]+[(r-r*cos(a),-.035-r*sin(a),0) for a in [pi*i/8 for i in range(1,9)]]+[(2*r-.002,-.012,0)]
    tube('Hook',steel,pts,[.0065]*(len(pts)-1)+[.0015],7)
    tube('Hook eye',steel,[(.012*sin(tau*i/10),top+.012+.012*cos(tau*i/10),0) for i in range(11)],.0042,6)

def bait_worm():
    hook()
    path=[(-.062,.055,.03),(-.045,.075,.012),(-.012,.068,0),(.012,.04,.008),(-.004,.008,.016),(-.02,-.022,.0),(.0,-.052,-.012),(.034,-.072,0),(.062,-.05,.012),(.07,-.012,.018),(.09,.018,.012),(.118,.022,-.006)]
    # Fine steps give the body its rings; the saddle is thicker and paler.
    pts=[];rad=[]
    from mathutils import Vector
    m=len(path)-1;steps=66
    for i in range(steps+1):
        x=i/steps*m;j=min(m-1,int(x));t=x-j
        p=[Vector(path[max(0,min(m,j+q))]) for q in (-1,0,1,2)]
        pts.append(tuple(.5*((2*p[1])+(p[2]-p[0])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(3*p[1]-p[0]-3*p[2]+p[3])*t**3)))
        u=i/steps
        rad.append((.0165*min(1,(u*9+.25))**.5*min(1,((1-u)*5+.18))**.6)*(1.1 if i%3==0 else .97)*(1.22 if .22<u<.34 else 1))
    tube('Earthworm',0xe58a86,pts,rad,9)
    tube('Saddle',0xf6b9a6,pts[14:23],[r*1.06 for r in rad[14:23]],9)

def bait_dough():
    hook(.095)
    n=18;rows=[]
    for k in range(13):
        v=pi*(k+.35)/12.7;row=[]
        for i in range(n):
            a=tau*i/n;r=.064*(1+.05*sin(3*a+2*v)+.045*cos(5*v+2*a))
            row.append((r*sin(v)*cos(a)+.008,-.01+r*cos(v)*.92,r*sin(v)*sin(a)))
        rows.append(row)
    skin('Dough',0xe7bd74,rows,smooth=True)
    for i in range(15):
        y=1-2*(i+.5)/15;q=(1-y*y)**.5;a=i*2.4
        x,yy,z=q*cos(a),y,q*sin(a)
        with move((.008+x*.064,-.01+yy*.06,z*.064),(0,-a,0)):
            lathe('Grain',[0xfff0c0,0xb9783a,0xf6d58b][i%3],[(-.012,.002),(-.005,.0068),(.005,.0062),(.012,.002)],sides=7,rot=(.6*i,0,.4))

def bait_shrimp():
    hook()
    c=0xff9d7a;d=0xf4775e
    # Shell plates overlap down one curled back.
    pts=[];rad=[];n=42
    for i in range(n+1):
        u=i/n;a=-.55+3.35*u
        pts.append((-.012+.058*sin(a)*1.05,.012+.062*cos(a),0))
        plate=(u*7)%1
        rad.append((.0315-.0185*u)*(1.0+.1*(1-plate))*min(1,.35+u*9))
    tube('Shrimp',c,pts,rad,12)
    for i in range(1,7):
        k=int(i/7*n);x,y,_=pts[k]
        tube('Plate edge',d,[(x+rad[k]*1.02*cos(b)*(x+.012)/.062,y+rad[k]*1.02*cos(b)*(y-.012)/.062,rad[k]*1.02*sin(b)) for b in [-1.5+3*j/8 for j in range(9)]],.0032,5)
    x,y,_=pts[-1]
    for s in (-1,0,1):
        tube('Tail fan',d,[(x,y,0),(x-.02,y-.008,s*.014),(x-.045,y-.002,s*.03)],[.008,.0125,.004],7)
    hx,hy,_=pts[1]
    for s in (-1,1):
        lathe('Eye',ink,[(-.008,.002),(-.004,.0078),(.004,.0078),(.008,.002)],(hx-.004,hy+.016,s*.022),8)
        tube('Feeler',d,[(hx-.012,hy+.004,s*.008),(hx-.05,hy+.03,s*.026),(hx-.085,hy+.012,s*.05),(hx-.11,hy-.03,s*.06)],[.004,.0032,.0024,.0014],5)
        for j in range(4):
            k=int((.2+j*.13)*n);px,py,_=pts[k]
            ix,iy=(-.012-px)*.75,(.012-py)*.75
            tube('Leg',c,[(px+ix*.4,py+iy*.4,s*.012),(px+ix*.75,py+iy*.75,s*.02),(px+ix*1.0-.006,py+iy*1.0-.008,s*.017)],[.0042,.0032,.0016],5)

def bait_pearl():
    # A jig: gold cap, pearl head with an eye, and a skirt of soft feathers.
    tube('Hook',steel,[(0,.11,0),(0,.02,0),(0,-.07,0)]+[(.034-.034*cos(a),-.07-.034*sin(a),0) for a in [pi*i/8 for i in range(1,9)]]+[(.067,-.045,0)],[.0062]*11+[.0015],7)
    tube('Hook eye',steel,[(.012*sin(tau*i/10),.122+.012*cos(tau*i/10),0) for i in range(11)],.0042,6)
    lathe('Pearl head',0xfff4f6,[(-.012,.018),(0,.034),(.024,.044),(.05,.037),(.068,.02),(.075,.008)],sides=18)
    lathe('Gold collar',gold,[(-.02,.019),(-.012,.026),(0,.028),(.007,.024)],sides=16)
    lathe('Gold cap',gold,[(.064,.026),(.074,.022),(.09,.012),(.098,.006)],sides=14)
    for s in (-1,1):
        lathe('Lure eye',0x4b4ba8,[(-.004,.013),(.003,.012),(.006,.004)],(0,.03,s*.0425),12,(s*pi/2,0,0))
    for k in range(9):
        c=[0xb79cf2,0x8fdcec,0xffc4dd][k%3]
        with move((0,-.014,0),(0,tau*k/9,0)):
            rows=[]
            for i in range(9):
                u=i/8;w=.0135*sin(pi*min(.98,u*.8+.16));z=.012+.05*u**1.4;y=-.115*u+.012*sin(u*pi)
                rows.append([(-w,y,z),(0,y,z+.005),(w,y,z),(0,y,z-.003)])
            skin('Feather',c,rows,smooth=True)
