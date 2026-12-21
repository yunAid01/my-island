"""Editable Christmas market miniatures. Y up, +Z faces the player."""
from math import pi, sin, cos, tau
from shapes import box, move, rail, lathe, tube, skin, plaque

red,green,gold,cream,coal=0xdf3345,0x118364,0xffc54d,0xfff6db,0x392638

def bead(c,p,r,n=8):
    lathe('Glaze',c,[(r*sin(a),r*cos(a)) for a in (-1.43,-.79,0,.79,1.43)],p,n,smooth=True)

def bow(x,y,z,c):
    for s in (-1,1):
        tube('Velvet loop',c,[(x+s*dx,y+dy,z+dz) for dx,dy,dz in
             [(0,0,0),(.12,.11,0),(.2,.12,.03),(.24,.045,.06),(.18,.005,.06),(0,0,.04)]],.036)
        rail('Ribbon',c,(x,y,z),(x+s*.13,y-.2,z+.04),.079,.028,.01)
    bead(c,(x,y,z+.064),.069)

def fir():
    lathe('Stoneware',0xb74632,[(0,.255),(.04,.28),(.34,.336),(.38,.37),(.43,.37),(.45,.33)],sides=16)
    lathe('Gilding',gold,[(.32,.34),(.377,.36)],sides=16)
    for i,c in enumerate((0x105844,0x0a7856,0x2d9561)):
        r=.799-.157*i
        with move((0,.41+i*.49,0),(0,i*.42,0)):
            def tier(name,color,profile):
                rows=[]
                for y,w,amp in profile:
                    rows.append([(r*w*cos(a),y+amp*cos(a*8),-r*w*sin(a)) for a in (tau*j/32 for j in range(32))])
                skin(name,color,rows,smooth=True)
            tier('Pine boughs',c,[(0,.9,.057),(.089,1,.056),(.24,.77,.026),(.65,.34,0),(1,.047,0)])
            tier('Snow mantle',0xf2fcff,[(.14,.971,.044),(.17,.99,.041),(.244,.84,.031),(.74,.307,0),(1.043,.022,0)])
            for j in range(8):
                a=j*pi/4
                bead([red,gold,0x4ad2ca,cream][(i+j)%4],(r*.925*sin(a),.112,r*.925*cos(a)),.071)
    plaque('Golden star',gold,[(sin(a)*s,cos(a)*s) for a,s in [(j*pi/5,.286 if j%2==0 else .138) for j in range(10)]],.118,(0,2.55,0),.021)
    bow(0,1.95,.31,red)

def snowman():
    for x,y,z,r in [(0,.524,0,.529),(0,1.251,0,.423)]:bead(0xf6fcff,(x,y,z),r,16)
    for s in (-1,1):
        bead(coal,(.147*s,1.288,.39),.041)
        bead(0xffad86,(.239*s,1.173,.34),.058)
        rail('Twig',0x71402d,(.29*s,.61,0),(.752*s,1.03,0),.056,.056,.01)
        rail('Twig',0x71402d,(.59*s,.88,0),(.623*s,1.075,.03),.04,.04)
        box('Mittens',green,(s*.712,1.018,0),(.21,.257,.19),.079,(0,0,-s*.57))
    tube('Carrot',0xfb7326,[(0,1.214,.38),(.066,1.203,.575),(.12,1.201,.661)],[.068,.038,.004])
    for i in range(3):bead(coal,(0,.746-i*.159,.47+.06*sin(i*1.35)),.048)
    lathe('Scarf',red,[(.87,.365),(.94,.424),(1.063,.4),(1.089,.34)],sides=18,smooth=True)
    tube('Scarf tail',red,[(-.157,.994,.374),(-.21,.87,.39),(-.206,.666,.49),(-.245,.574,.492)],.087)
    with move((0,1.561,0),(0,0,-.16)):
        lathe('Santa cap',red,[(0,.344),(.22,.228),(.43,.085)],sides=16,smooth=True)
        lathe('Fleece',cream,[(-.06,.36),(-.02,.39),(.1,.35)],sides=16,smooth=True)
        bead(cream,(0,.444,0),.126)

def gifts():
    for x,z,h,w,c,d,t in [(-.26,-.147,.7,.723,red,gold,-.17),(.34,.144,.492,.559,green,cream,.22),(-.305,.433,.32,.41,gold,red,.17)]:
        with move((x,0,z),(0,t,0)):
            box('Velvet box',c,(0,h*.5,0),(w,h,w),.039)
            box('Lid',c,(0,h,0),(w+.055,.124,w+.055),.029)
            for i in (0,1):
                box('Wrap',d,(0,h*.5+.031,0),(.101,h+.075,w+.072),.013,(0,i*pi/2,0))
            bow(0,h+.1,0,d)

def cane():
    lathe('Base',green,[(0,.258),(.061,.28),(.17,.19)],sides=12)
    path=[(0,i*.145+.135,0) for i in range(10)]+[(.293-.293*cos(i*pi/10),1.44+.293*sin(i*pi/10),0) for i in range(1,11)]
    for i in range(len(path)-1):
        tube('Peppermint',red if i%2 else cream,path[i:i+2],.105,10)
        if i>=9:bead(red if i%2 else cream,path[i],.106)
    bead(cream,path[-1],.104)
    bow(0,1.066,.11,green)
    lathe('Bell',gold,[(-.1,.115),(.035,.067),(.095,.027)],(0,.9,.18),10)

def wreath():
    lathe('Copper foot',0xc2874b,[(0,.318),(.07,.32),(.16,.12),(.69,.069)])
    for i in range(16):
        a=i*pi/8
        with move((0,1.18,0),(0,0,a)):
            lathe('Evergreen',green if i%2 else 0x176046,[(-.233,.157),(-.14,.204),(.21,.106)],(.482,0,0),8,smooth=True)
            if i%2:bead(red if i%4==1 else gold,(.482,0,.18),.069)
    bow(0,1.66,.245,red)
    lathe('Bell',gold,[(1.038,.184),(1.108,.137),(1.29,.106),(1.32,.052)],sides=12)
    bead(gold,(0,1.013,0),.05)
    rail('Cord',gold,(0,1.33,0),(0,1.57,0),.029)

def brazier():
    lathe('Ashes',coal,[(.02,.626),(.118,.584)],sides=12)
    for i in range(11):
        a=tau*i/11
        box('Hearth',0x928378 if i%2 else 0x706065,(.632*cos(a),.13,-.632*sin(a)),(.251,.259,.354),.071,(0,a,0))
    for i in range(6):
        with move(rot=(0,i*pi/3,0)):
            tube('Birch bark',0x813c29,[(.41,.195,0),(.108,.54,0)],.108,8)
            tube('Cut end',0xe8ac64,[(.414,.192,0),(.426,.18,0)],.096,8)
