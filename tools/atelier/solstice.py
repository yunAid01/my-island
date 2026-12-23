"""Blender assets for the plaza fir. The plus Z side of each bough faces outwards."""
from math import pi, tau, sin, cos
from shapes import mesh, skin, lathe, tube, plaque, move

def spray():
    # Curved cross-sections give each drooping branch a spine and two fans.
    def frond(name, colour, sections, x0=0., lean=0.):
        rows=[]
        for z,y,width,rise in sections:
            rows.append([(x0+lean*(z-sections[0][0])+width*u,y+rise*v,z-.023*abs(u))
                         for u,v in [(-1,0),(-.75,.61),(-.28,.93),(0,1),(.31,.95),(.7,.65),(1,0),(.51,-.36),(0,-.54),(-.52,-.31)]])
        skin(name,colour,rows,smooth=True)
    frond('Fir · central spine',0x166b51,[
        (-.01,1.15,.13,.28),(.26,.84,.60,.29),(.54,.47,1.01,.27),(.76,.235,1.14,.235),
        (.9,.11,.79,.161),(.98,.058,.38,.091),(1.017,.045,.039,.013)])
    for sign in [-1,1]:
        frond('Balsam · fan',0x229269,[(.44,.648,.24,.09),(.61,.497,.54,.135),(.81,.253,.516,.136),
            (.898,.167,.34,.09),(.945,.112,.05,.017)],.236*sign,1.18*sign)
        frond('Overhanging tips',0x0e5548,[(.55,.21,.13,.11),(.704,.105,.431,.121),
            (.864,.024,.39,.08),(.931,-.028,.08,.014)],.397*sign,1.27*sign)
    frond('First snow · ridge',0xf5ffff,[(.45,.904,.041,.008),(.59,.687,.45,.066),
        (.768,.453,.657,.079),(.88,.29,.537,.074),(.954,.193,.39,.054),(.988,.132,.09,.021)],.01,-.13)
    frond('First snow · left fall',0xccebef,[(.62,.62,.064,.008),(.704,.495,.396,.061),(.824,.346,.338,.067),
        (.90,.239,.048,.016)],-.47,-1.12)

def trunk():
    lathe('Spruce · tapered foot',0x855036,[(0,.6),(.24,.57),(.53,.51),(2,.456),(4,.393),(6,.351)],sides=14)
    for j in range(11):
        a=j*tau/11
        with move(rot=(0,a,0)):
            tube('Bark grooves',0x663932,[(0,.02,.54),(.047,.31,.53),(-.01,1.21,.455),(.015,2.9,.398)], [.13,.075,.038,.015],5)
    for y in [.42,2.33]:
        lathe('Gilt band',0xffc150,[(y,.565 if y<1 else .47),(y+.065,.565 if y<1 else .47)],sides=16)
    for s in (-1,1):
        with move((s*.2,.63,.46),(0,s*.32,0)):
            lathe('Wrapped velvet',0xc72039,[(0,.106),(.046,.12),(.107,.114),(1.52,.093),(1.603,.104)],sides=10)
            for y in (.065,1.51):
                lathe('Gold seam',0xffc54c,[(y,.122),(y+.045,.122)],sides=10)

def finial():
    # A hollow-edged, faceted star with a folded brass lip on both faces.
    for side in (1,-1):
        outer=[(sin(a)*r,cos(a)*r,0.) for a,r in [(i*pi/5,1.12 if i%2==0 else .544) for i in range(10)]]
        rim=[(x*.83,y*.83,side*.115) for x,y,z in outer]
        for i in range(10):
            j=(i+1)%10
            mesh('Star · rolled gold',0xffb42f,[outer[i],outer[j],rim[j],rim[i]],[(0,1,2,3) if side<0 else (3,2,1,0)])
            mesh('Star · facet',0xffea72 if i%2 else 0xfff8c6,[rim[i],rim[j],(0,0,side*.475)],
                 [(0,1,2) if side<0 else (2,1,0)])
    lathe('Star · base',0xd3832c,[(-1.3,.138),(-1.18,.156),(-.65,.09),(-.32,.064)],sides=10)

def ribbon():
    for s in (-1,1):
        # A loop turns back into the knot, the lighter edge follows its fold.
        loop=[(.04,.045,0,.072),(.232,.163,.038,.158),(.436,.205,.042,.178),
              (.55,.174,.103,.198),(.526,.11,.183,.164),(.333,.086,.196,.128),(.067,.056,.128,.059)]
        skin('Velvet loop',0xd41b34,[[(s*x,y+dy*w,z+dz) for dy,dz in [(-1,0),(.02,-.038),(1,0),(.125,.047)]] for x,y,z,w in loop],smooth=True)
        tube('Gold edging',0xffc153,[(s*x,y+w,z) for x,y,z,w in loop],.017,5)
        plaque('Forked tail',0xba1731,[(s*x,y) for x,y in [(.01,.02),(.176,-.008),(.397,-.452),
            (.237,-.4),(.149,-.54)]],.052,(0,.012,.047),.012)
    lathe('Knot',0xfa3738,[(-.1,.092),(-.061,.129),(.124,.128),(.178,.08)],(0,0,.159),9,smooth=True)
    lathe('Bell',0xf8a32b,[(-.38,.205),(-.323,.193),(-.296,.156),(-.135,.124),(-.067,.063)],(0,0,.163),12,smooth=True)
    lathe('Clapper',0xffdd66,[(-.45,.027),(-.403,.066),(-.378,.071)],(0,0,.163),8)

def bauble():
    lathe('Lacquer',0xf72b39,[(-.246,.036),(-.196,.159),(-.09,.233),(.038,.252),(.174,.182),(.243,.067)],sides=12,smooth=True)
    lathe('Equator',0xffcd50,[(-.062,.244),(-.035,.253),(.018,.259),(.032,.255)],sides=12)
    lathe('Ferrule',0xffcb54,[(.211,.075),(.253,.079),(.3,.053),(.304,.016),(.47,.016)],sides=8)
    plaque('Glint',0xfff8d8,[(-.044,0),(0,.079),(.04,0),(0,-.065)],.02,(-.094,.103,.198),rot=(-.46,-.42,0))
