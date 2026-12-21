"""Bloom heads centred at their stem joint. Mushroom clusters stand on y=0."""
from math import tau, sin, cos
from shapes import move, skin, lathe

def fan(title, tint, radii, lift, length, curve):
    rings=[]
    for i,r in enumerate(radii):
        t=i/(len(radii)-1)
        row=[]
        for j in range(6):
            s=tau*j/6
            x=r*cos(s)
            y=lift*t*t+curve*sin(t*3.6)+.018*sin(s)+.31*abs(x)
            row.append((x,y,-length*t))
        rings.append(row)
    skin(title,tint,rings,smooth=True)

def bloom(n, narrow):
    for i in range(n):
        a=tau*(i+.024*sin(3*i))/n
        with move((0,0,0),(.064*sin(8*i),a,0)):
            widths=[.024,.055,.125,.101,.009] if narrow else [.015,.059,.082,.108,.083,.024]
            fan('Petal',0xfff4cf if i%2 else 0xffffff,widths,.132 if narrow else .065,
                (.39 if narrow else .35)+.028*sin(i*7),-.039 if narrow else .017)
    for i in range(3):
        with move((0,-.26+i*.065,0),(0,i*tau/3,0)):
            fan('Furled leaf',0x67c64a,[.008,.061,.111,.048,.004],.101,.285,.036)

def marigold(): bloom(10,False)
def starcup(): bloom(6,True)

def cap(tall):
    # The creamy fringe rolls inside the overhang. Unequal lobes soften the edges.
    stalk=[(-.03,.153),(.035,.188),(.114,.18),(.25,.127),(.38,.094),(.56,.115)]
    skin('Bent stipe',0xffe4ad,[
        [(.092*sin(y*4)+r*cos(i*tau/10),y,-.94*r*sin(i*tau/10)) for i in range(10)] for y,r in stalk],smooth=True)
    profile=[(.39,.09),(.403,.28),(.43,.366),(.466,.4),(.554,.355),(.705,.254),(.83,.15),(.878,.05)]
    if not tall:
        profile=[(.38,.104),(.364,.29),(.365,.414),(.422,.463),(.504,.446),(.625,.329),(.716,.151),(.747,.04)]
    rings=[]
    for y,r in profile:
        row=[]
        for j in range(16):
            a=tau*j/16
            w=r*(1+.054*sin(3*a)+.032*cos(a*5))
            row.append((w*cos(a)+.085-y*.054,y+.075*w*sin(2*a+.28),-.91*w*sin(a)))
        rings.append(row)
    skin('Gill rim',0xffce90,rings[:4],smooth=True)
    skin('Silk cap',0xff9e3c if tall else 0xee5341,rings[3:],smooth=True)
    for i in range(7):
        a=i*2.4
        radius=.167 if i%2==0 else .309
        if tall: radius*=.81
        y=(.915-.621*radius if tall else .768-.405*radius)+.075*radius*sin(2*a+.28)
        with move((.05+radius*cos(a),y,-.91*radius*sin(a)),(0,a,0)):
            r=.042+.019*sin(3.1*a+.7)
            lathe('Freckle',0xfff7db,[(-.021,r),(.002,r),(.016,r*.47)],sides=7,rot=(0,0,-.83 if tall else -.52),smooth=True)

def toadstool(): cap(False)
def bellcap(): cap(True)
