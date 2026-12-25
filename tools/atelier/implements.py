"""Garden implements. Origin at the mitten, +Z along the reach of the tool."""
from math import pi, sin, cos, tau
from shapes import box, lathe, move, plaque, rail, skin, tube

oak, bark, hide = 0xBC6A32, 0x864823, 0x613632
gold, honey, cream = 0xFFC452, 0xE69A39, 0xFFF3CE
iron, steel, edge = 0x354759, 0x658999, 0xD9F6FD
enamel, dark = 0x11A698, 0x14695E
along = (pi/2, 0, 0)
across = (0, 0, pi/2)

def shaft(z):
    # One bent ash haft: rounded pommel, a waist for the palm, a slow taper and
    # a swell that disappears into the socket. The hide wrap follows its bend.
    path=[(-.236,-.03,.02),(-.226,-.03,.046),(-.2,-.027,.064),(-.165,-.018,.062),(-.12,-.008,.05),(0,0,.047),
          (.15,.006,.045),(.34,.013,.041),(z-.24,.004,.043),(z-.1,-.004,.05),(z,0,.054)]
    tube('Ash haft', oak, [(0,y,u) for u,y,_ in path],[r for *_,r in path],14)
    wrap=[]
    for i in range(6):
        u=-.118+.044*i
        wrap+=[(u,.0535),(u+.011,.0595),(u+.022,.061),(u+.033,.0595)]
    wrap.append((.146,.0535))
    wrap=[(-.124,.044)]+wrap+[(.152,.043)]
    tube('Hide wrap',hide,[(0,-.001+.004*(u+.12)/.27,u) for u,_ in wrap],[r for _,r in wrap],14)
    tube('Grain',bark,[(.02,.038,.2),(.022,.043,.32),(.013,.04,z-.2)],[.002,.0042,.002],5)

def _slab(w,h,n=4,p=.62):
    # A rounded rectangle, n points on each corner.
    out=[]
    for sx,sy,a0 in [(1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,3*pi/2)]:
        for j in range(n):
            a=a0+pi/2*j/(n-1)
            out.append((sx*w*p+w*(1-p)*cos(a),sy*h*p+h*(1-p)*sin(a)))
    return out

def axe():
    shaft(.905)
    # Head: a single forging from the soft poll to the flared bit (0,-.33,.91).
    rows=[]
    for y,w,r,f in [(.178,.045,.07,0),(.17,.066,.092,0),(.14,.08,.104,0),(.06,.085,.108,0),(-.02,.08,.108,0),
                    (-.08,.064,.112,-.004),(-.14,.05,.13,-.01),(-.2,.037,.166,-.012),(-.25,.026,.199,-.008)]:
        rows.append([(x,y,.91+u+f) for x,u in reversed(_slab(w,r))])
    skin('Forged head',steel,rows)
    bit=[]
    for y,w,r,bow in [(-.249,.0262,.2,0),(-.285,.016,.218,.006),(-.318,.004,.222,.034)]:
        ring=_slab(w,r,5,.7)
        bit.append([(x,y+bow*(u/r)**2-(.012 if bow>.02 else 0),.902+u) for x,u in reversed(ring)])
    skin('Honed bit',edge,bit)
    lathe('End grain',honey,[(.99,.05),(1.012,.047),(1.022,.03)],(0,.0,0),14,along)
    for s in (-1,1):
        lathe('Rivet',gold,[(s*.078,.034),(s*.09,.032),(s*.097,.02),(s*.099,.006)],(0,.05,.905),12,across)

def hammer():
    shaft(.65)
    # A turned mallet head, barrel shaped, between two hooped faces.
    lathe('Mallet head',iron,[(-.168,.118),(-.16,.126),(-.07,.134),(.07,.134),(.16,.126),(.168,.118)],(0,0,.622),20)
    for s in (-1,1):
        lathe('Brass hoop',gold,[(s*.128,.126),(s*.133,.139),(s*.142,.143),(s*.17,.141),(s*.18,.137),(s*.184,.126)],(0,0,.622),20)
        lathe('Striking face',steel,[(s*.18,.126),(s*.192,.133),(s*.216,.131),(s*.23,.121),(s*.237,.1),(s*.238,.03)],(0,0,.622),20)
        plaque('Maker mark',cream,[(0,.062),(.014,.018),(.056,0),(.014,-.018),(0,-.062),(-.014,-.018),(-.056,0),(-.014,.018)],
               .012,(s*.133,0,.622),rot=(0,pi/2,0))
    lathe('End grain',honey,[(.742,.05),(.764,.047),(.774,.03)],(0,0,0),14,along)

def shovel():
    shaft(.84)
    # The blade is one dished sheet: shoulders roll over, the nose comes to a
    # soft point, and the hollow deepens towards the socket.
    rows=[]
    for z,w,h in [(.8,.15,.02),(.808,.19,.036),(.83,.208,.05),(.9,.216,.06),(.98,.213,.06),(1.05,.194,.054),(1.11,.158,.044),
                  (1.16,.11,.031),(1.2,.056,.018),(1.221,.012,.012)]:
        top=[]
        for j in range(9):
            t=j/4-1
            top.append((w*sin(t*pi/2),h*abs(t)**2.4-.012*(1-t*t)))
        rows.append([(x,y,z) for x,y in top]+[(x*.985,y-.022,z) for x,y in reversed(top)])
    skin('Dished blade',steel,rows)
    tube('Bright edge',edge,[(s*x,y,z) for s,x,y,z in [(-1,.214,.052,.95),(-1,.196,.045,1.05),(-1,.16,.034,1.11),(-1,.111,.021,1.162),(-1,.056,.008,1.204),
         (1,0,-.002,1.224),(1,.056,.008,1.204),(1,.111,.021,1.162),(1,.16,.034,1.11),(1,.196,.045,1.05),(1,.214,.052,.95)]],
         [.006,.012,.014,.015,.015,.015,.015,.015,.014,.012,.006],8)
    tube('Spine',steel,[(0,.0,.8),(0,.006,.9),(0,.004,1.0),(0,-.006,1.09)],[.05,.043,.028,.008],10)
    lathe('Socket',iron,[(.7,.05),(.708,.06),(.73,.063),(.8,.061),(.86,.056),(.9,.044),(.925,.02)],sides=16,rot=along)
    lathe('Socket ring',gold,[(.722,.06),(.727,.068),(.745,.068),(.75,.06)],sides=16,rot=along,caps=False)

def can():
    # Rolled rim and bail. The animation emits each drop at the face of the rose.
    tube('Bail',gold,[(0,.183*cos(a)-.183,.196*sin(a)) for a in [i*pi/14 for i in range(-7,8)]],.018,10)
    lathe('Palm grip',oak,[(-.112,.02),(-.108,.032),(-.09,.04),(0,.044),(.09,.04),(.108,.032),(.112,.02)],(0,-.008,0),14,along)
    lathe('Reservoir',enamel,[(-.522,.17),(-.519,.205),(-.505,.232),(-.47,.249),(-.4,.253),(-.32,.243),(-.25,.216),(-.205,.186),
                              (-.186,.172),(-.186,.156),(-.21,.15),(-.262,.15)],sides=24)
    lathe('Water',0x77D9EE,[(-.24,.151),(-.232,.151),(-.231,.05)],sides=20)
    lathe('Rolled lip',gold,[(-.2,.17),(-.198,.184),(-.187,.19),(-.177,.183),(-.176,.168),(-.186,.158)],sides=24,caps=False)
    lathe('Foot ring',gold,[(-.531,.2),(-.529,.222),(-.517,.236),(-.502,.236),(-.497,.228)],sides=24)
    tube('Rear loop',dark,[(0,-.232,-.2),(0,-.212,-.262),(0,-.215,-.325),(0,-.246,-.376),(0,-.3,-.402),
         (0,-.358,-.396),(0,-.408,-.362),(0,-.436,-.306),(0,-.444,-.236)],[.03,.028,.027,.027,.027,.027,.027,.028,.031],10)
    for s in (-1,1):
        plaque('Dewdrop',cream,[(0,.092),(.028,.045),(.052,.008),(.058,-.03),(.04,-.062),(0,-.076),
               (-.04,-.062),(-.058,-.03),(-.052,.008),(-.028,.045)],.018,(.247*s,-.375,0),rot=(0,pi/2,-.05*s))
    tube('Spout',enamel,[(0,-.42,.19),(0,-.392,.262),(0,-.33,.36),(0,-.24,.49),(0,-.15,.614),(0,-.092,.7)],
         [.1,.078,.058,.046,.043,.06],14)
    with move((0,-.067,.743),(pi/3,0,0)):
        lathe('Rose',gold,[(-.07,.05),(-.05,.086),(-.02,.118),(.008,.13),(.028,.13),(.038,.122),(.044,.1),(.05,.03)],sides=20)
        for i in range(7):
            a=(i-1)*pi/3
            r=0 if i==0 else .072
            lathe('Spray port',dark,[(.04,.0135),(.0505 if i==0 else .0475,.0125)],(r*sin(a),0,r*cos(a)),7)

def packet():
    box('Seed envelope',cream,(0,0,0),(.231,.291,.062),.013)
    box('Fold',oak,(0,-.12,0),(.232,.038,.064),.003)
    plaque('Open flap',honey,[(-.112,0),(.112,0),(.081,.055),(-.081,.055)],.009,(0,.143,-.026),rot=(-.79,0,0))
    for s in (-1,1):
        plaque('Seed print',gold,[(0,.051),(.034,0),(.028,-.026),(0,-.037),(-.028,-.026),(-.034,0)],.008,(0,-.025,s*.033))
        plaque('Leaf print',dark,[(0,0),(.006,.036),(.072,.058),(.053,.011)],.008,(0,.024,s*.033))

def basket():
    lathe('Willow',bark,[(-.115,.153),(.044,.213),(.096,.204)],sides=16)
    for i in range(14):
        with move(rot=(0,i*tau/14,0)):
            box('Upright',honey,(0,-.017,.186),(.044,.19,.023),.003,rot=(.321,0,0))
    for y,r in [(-.097,.165),(0,.204),(.067,.221)]:
        lathe('Reed',gold,[(y-.016,r-.006),(y,r),(y+.016,r-.006)],sides=16)
    lathe('Cream cloth',cream,[(.09,.205),(.107,.203),(.126,.128)],sides=16)
    for i in (-1,0,1):
        plaque('Greens',0x64A93A if i else 0xAECE55,
               [(-.059,.063),(-.017,.123),(.018,.135),(.046,.103),(.059,.067),(.006,0)],
               .023,(i*.047,.109,.043),rot=(.145*i,0,-.82*i))
    with move((0,.068,-.051),(-.47,0,0)):
        tube('Bent handle',oak,[(.202*cos(a),.181*sin(a),0) for a in [i*pi/12 for i in range(13)]],.017)
