"""A short, well-pruned eating apple, rooted on the local felling hinge."""
from math import cos, sin, tau
from orchard import _shell
from shapes import mesh, tube, move


def _bole():
    # Five compressed root flares turn into shallow ridges higher up the trunk.
    rings = []
    for x,y,z,r,flare in [
        (0,0,0,.204,.144), (.004,.129,-.021,.194,.115),
        (-.047,.37,-.01,.178,.043), (-.074,.75,.051,.168,.018),
        (-.02,.99,.037,.181,.021), (.087,1.23,-.032,.18,.016),
        (.114,1.48,-.083,.137,.021), (-.082,1.87,-.085,.119,.016),
        (-.12,2.24,.04,.092,.01), (.074,2.83,.13,.071,0)]:
        row = []
        for i in range(10):
            a = tau*i/10+.61*y
            w = r*(1+.057*sin(3*a-2*y)) + (flare if i%2==0 else 0)
            row.append((x+w*cos(a),y,z+w*sin(a)))
        rings.append(row)
    _shell("Orchard stock",0x995438,(0,0,0),rings,(.088,2.92,.12))

    # Raised lip of a cut branch and its pale heartwood.
    root = (-.055,.674,.121)
    for r,h,c in [(.108,.262,0x71412c),(.075,.273,0xe7ac63),(.039,.277,0xb56a41)]:
        rim = [(-.003+r*cos(tau*i/8),.757+1.16*r*sin(tau*i/8),
                h-r*.42*sin(tau*i/8)) for i in range(8)]
        _shell("Pruning scar",c,root,[rim],(-.003,.757,h+.012))


def _leaf(origin,angle,length,tint,tilt):
    # A folded leaf with a descending tip. One keel and four flared edges.
    with move(origin,(tilt,-angle,0)):
        w = length*.34
        verts = [(0,0,0),(.36*length,.12*length,-w),(.72*length,.1*length,-.75*w),
                 (length,.01*length,.06*w),(.56*length,.13*length,w),
                 (.26*length,.08*length,.81*w),(.48*length,.24*length,0),
                 (.46*length,.035*length,0)]
        faces = [(i,(i+1)%6,k) for k in (6,7) for i in range(6)]
        mesh("Curled leaf",tint,verts,faces,smooth=True)


def _fruit(angle,distance,y,size,shade,lean):
    # High shoulders, a recessed stalk well and the five ridges of the calyx.
    with move((cos(angle)*distance,y,sin(angle)*distance),(0,-angle,0)):
        rings = []
        for h,r in [(-.93,.51),(-.48,.87),(.25,1),(.814,.83),(.995,.41)]:
            row = []
            for j in range(9):
                a = tau*j/9+.04*h
                width = size*r*(1+.052*sin(5*a+lean))
                row.append((cos(a)*width,size*(h+.075*cos(a)+.06*sin(5*a)),sin(a)*width))
            rings.append(row)
        _shell("Apple",shade,(0,-.79*size,0),rings,(-.012,.68*size,0))
        tube("Fruit spur",0x59382a,[(0,.6*size,0),(.009,1.36*size,0),
             (-.331,1.64*size,.058*lean)],[.019,.023,.031],sides=4)
        _leaf((.006,1.29*size,0),1.14*lean,.254,0xb2da41,lean*.62)
        # Tiny enamel glint on the outer shoulder.
        with move((.82*size,.611*size,.22*size),(0,-.28,.415)):
            _shell("Gleam",0xffdca5,(-.044,0,0),
                   [[(0,.049,0),(0,0,-.029),(0,-.049,0),(0,0,.029)]],(.016,0,0))


def _bough(x,y,z,angle,depth,width,height,phase,tint,n=14):
    # A tapered spray with a ruffled lower skirt. The crown slopes away
    # from the tree's axis so that neighbouring tiers overlap like shingles.
    with move((x,y,z),(0,-angle,0)):
        rings = []
        for h,r in [(.102,.59),(.32,1),(.677,.84),(.89,.495)]:
            row = []
            for i in range(n):
                a = tau*i/n
                curl = sin(5*a+phase)+.61*cos(3*a-.7*phase)
                d = r*(1+.125*curl+.044*sin(7*a))
                row.append((depth*(d*cos(a)+.13-.33*h),
                            height*(h+r*(.083*curl-.121*cos(a))),
                            width*(d*sin(a)+.077*cos(a+phase))))
            rings.append(row)
        _shell("Leafy fan",tint,(0,0,0),rings,(-depth*.32,height,.047))
        # Wider individual blades break the silhouette in pairs.
        for j in (2,n-3):
            u,v,w = rings[2][j]
            start = (.94*u,v-.014,.94*w)
            s = 1 if j==2 else -1
            _leaf(start,s*1.24,.233,0x97c943,s*.36)
            _leaf(start,s*.14,.159,0x75b339,-s*.54)


def apple():
    _bole()
    # Each fork carries a fruit at the low outer edge, clear of the skirt.
    arms = [
        # azimuth, reach, fork height, depth, width, rise, green, fruit size
        (.128,.882,1.56,.552,.755,1.21,0x418e49,.214),
        (1.19,.79,1.89,.652,.762,1.15,0x68ac3b,.235),
        (2.282,.901,1.408,.588,.749,1.316,0x398b49,.23),
        (3.236,.81,1.832,.625,.774,1.29,0x549f3c,.215),
        (4.39,.879,1.584,.594,.786,1.25,0x34854a,.214),
        (5.394,.76,1.969,.693,.745,1.035,0x63a332,.223),
    ]
    for i,(a,r,y,d,w,h,green,size) in enumerate(arms):
        x,z = cos(a)*r,sin(a)*r
        sign = 1 if i%2 else -1
        origin = (.053,1.19,-.035) if i%2 else (-.042,.92,.039)
        elbow = (.54*x-.091*sin(a),y-.21,.54*z+.09*cos(a))
        tube("Bearing limb",0x87482f,[origin,elbow,(x*.948,y+.028,z*.948),
             (x,y+.403,z)],[.132,.099,.076,.04],sides=6)
        tube("Lateral spur",0x84492d,[elbow,(x*.81+.21*sin(a),y+.04,z*.81-.21*cos(a)),
             (x+.36*sin(a),y+.382,z-.36*cos(a))],[.072,.05,.019],sides=5)
        _bough(x,y,z,a,d,w,h,i*1.413,green)
        _fruit(a+sign*.113,r+d*.932,y-.081,size,0xff3f24 if i%2 else 0xf42c2a,sign)

    _bough(-.53,2.245,-.184,3.53,.781,.8,1.023,.62,0x6eb334)
    _bough(.506,2.29,.005,.085,.758,.812,.976,2.29,0x7db837)
    _bough(.06,2.556,.034,1.28,.855,.993,1.144,3.94,0x8cc13a,18)
    _fruit(1.945,1.043,2.823,.209,0xff4a24,1)
    _fruit(4.913,.917,2.862,.221,0xe92d27,-1)
