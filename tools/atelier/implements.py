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
    # A bent, flared ash haft, tapered narrower between binding and socket.
    tube('Hand-cut ash', oak, [(0,y,u) for u,y in
         [(-.193,-.024),(-.16,-.014),(0,0),(.176,.006),(.38,.014),(z-.2,-.006),(z,0)]],
         [.052,.068,.05,.047,.041,.05,.058],10)
    for i in range(5):
        lathe('Leather wrap', bark if i%2 else hide, [(-.029,.057),(.025,.059)],
              (0,0,.053*i-.107),10,(1.46,0,0))
    for u in [-.155,.145,z-.12]:
        lathe('Ferrule',gold,[(-.017,.059),(-.01,.065),(.01,.065),(.017,.059)],(0,0,u),10,along)
    tube('Grain',honey,[(.018,.049,.171),(.022,.051,.318),(.012,.042,z-.157)],.005,4)

def axe():
    shaft(.905)
    box('Poll',iron,(0,.046,.89),(.182,.227,.233),.028)
    box('End grain',oak,(0,.047,1.012),(.085,.115,.022),.014)
    # The blade widens below the cheek. Its bevel meets the bark at (0,-.33,.91).
    def section(y,r,w,f):
        return [(x,y,.91+z+f) for x,z in [(-w,-r),(w,-r),(w,r),(-w,r)]]
    skin('Forged cheek',steel,[section(y,r,w,f) for y,r,w,f in
         [(.015,.113,.078,-.02),(-.095,.1,.072,-.018),(-.19,.15,.058,-.008),(-.268,.202,.045,0)]],bevel=.009)
    skin('Honed edge',edge,[section(-.263,.2,.046,0),
          [(-.006,-.299,.692),(.006,-.299,.692),(.006,-.299,1.128),(-.006,-.299,1.128)]])
    plaque('Curved bit',edge,[(-.218,-.299),(-.114,-.322),(0,-.33),(.114,-.322),(.218,-.299),(.19,-.291),(-.19,-.291)],
           .013,(0,0,.91),rot=(0,pi/2,0))
    for s in (-1,1):
        lathe('Through rivet',gold,[(-.012,.035),(0,.042),(.012,.035)],(s*.092,.055,.886),8,across)

def hammer():
    shaft(.65)
    box('Blue hammer head',iron,(0,0,.622),(.219,.29,.238),.027)
    for s in (-1,1):
        box('Brass band',gold,(0,s*.163,.622),(.241,.061,.248),.012)
        box('Striking face',steel,(0,s*.211,.622),(.226,.054,.235),.01)
        plaque('Maker mark',[gold,cream][s>0],[(0,.083),(.017,.026),(.072,0),(.019,-.025),
               (0,-.083),(-.022,-.024),(-.072,0),(-.018,.023)],.011,(s*.11,0,.622),rot=(0,pi/2,0))

def shovel():
    shaft(.934)
    # Folded blade sections curl at the sides and meet at the nose.
    rows=[]
    for z,w,h in [(.813,.207,.043),(.944,.219,.063),(1.065,.188,.053),(1.163,.105,.036),(1.221,.012,.015)]:
        lip=[(-w,h),(-w*.59,.009),(0,-.006),(w*.59,.009),(w,h)]
        rows.append([(x,y,z) for x,y in lip]+[(x,y-.031,z) for x,y in reversed(lip)])
    skin('Cupped spade',steel,rows)
    for s in (-1,1):
        box('Boot ledge',iron,(s*.134,.048,.826),(.158,.062,.058),.009)
        tube('Edge',edge,[(s*.217,.051,.948),(s*.187,.04,1.065),(s*.104,.023,1.163),
             (s*.009,.006,1.221)],.014,5)
    tube('Backbone',edge,[(0,.008,.864),(0,.014,.982),(0,.001,1.141)],[.039,.024,.008])
    lathe('Socket',iron,[(.737,.063),(.871,.068),(.958,.031)],sides=10,rot=along)

def can():
    # Rolled rim and bail. The animation emits each drop at the face of the rose.
    tube('Swinging bail',gold,[(0,.183*cos(a)-.183,.203*sin(a)) for a in [i*pi/10 for i in range(-5,6)]],.023)
    lathe('Palm grip',oak,[(-.117,.04),(-.09,.043),(.09,.043),(.117,.04)],(0,-.011,0),10,along)
    lathe('Enamel reservoir',enamel,[(-.52,.206),(-.487,.246),(-.29,.241),(-.208,.183),(-.184,.174),(-.181,.154),(-.259,.137)],sides=16)
    lathe('Wetted mouth',dark,[(-.26,.137),(-.235,.145)],sides=16)
    lathe('Water',0x77D9EE,[(-.238,.134),(-.23,.134)],sides=16)
    for y,r in [(-.193,.187),(-.48,.249)]:
        lathe('Rolled lip',gold,[(y-.019,r-.006),(y-.01,r),(y+.009,r),(y+.019,r-.006)],sides=16)
    tube('Rear loop',dark,[(0,-.258,-.189),(0,-.205,-.32),(0,-.249,-.399),
         (0,-.378,-.422),(0,-.436,-.369),(0,-.426,-.217)],.033,8)
    for s in (-1,1):
        plaque('Dewdrop',cream,[(0,.097),(.055,.016),(.061,-.036),(.043,-.071),(0,-.082),
               (-.043,-.071),(-.061,-.036),(-.055,.016)],.015,(.242*s,-.353,0),rot=(0,pi/2,0))
    tube('Swaged spout',enamel,[(0,-.377,.179),(0,-.309,.328),(0,-.141,.624),(0,-.078,.72)],
         [.087,.069,.044,.107],12)
    with move((0,-.067,.743),(pi/3,0,0)):
        lathe('Brass rose',gold,[(-.05,.11),(-.017,.13),(.032,.129),(.041,.119)],sides=16)
        for i in range(8):
            a=i*pi/4
            lathe('Spray port',dark,[(.04,.015),(.043,.014)],(.077*sin(a),0,.077*cos(a)),6)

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
