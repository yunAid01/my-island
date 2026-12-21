"""Rose cottage. Overlapping scalloped tile courses, ornamental ridge and satin bow."""
from math import sin,cos,tau,pi,atan2
from shapes import plaque, tube, box, skin, move, rail
berry=0xbe3468
pink=0xf34d90
rose=0xff90b5
blush=0xffb7ca
ivory=0xfff7de
gold=0xffb544
def gable():
    # Each course follows the change in pitch out towards the eaves.
    path=[(0,3.56),(.443,3.375),(.911,2.961),(1.32,2.561),(1.676,2.274),(1.991,2.16)]
    sidepath=[(-x,y) for x,y in reversed(path[1:])]+path
    plank=sidepath+[(x,y-.183) for x,y in reversed(sidepath)]
    plaque('Weather board',berry,plank,3.07,(0,0,0),.022)
    for end in [-1,1]:
        plaque('Barge board',pink,plank,.113,(0,0,end*1.529),.014)
        tube('Icing trim',ivory,[(x,y-.132,end*1.589) for x,y in sidepath],.026,6)
    for side in [-1,1]:
        for row,((x,y),(u,v)) in enumerate(zip(path,path[1:])):
            slope=atan2(v-y,u-x)
            width=((u-x)**2+(v-y)**2)**.5
            for j in range(9):
                c=[rose,0xff82aa,0xfa779f,rose,0xff93b1][(j+2*row+(side+1))%5]
                outline=[(-.045,-.17),(width-.047,-.17),(width+.018,-.143),
                         (width+.058,-.072),(width+.069,0),(width+.058,.072),
                         (width+.018,.143),(width-.047,.17),(-.045,.17)]
                # local X goes down the roof, local XY is the weather face
                with move((side*x,y+.036,(j-4)*.335),(0,0,slope*side)):
                    plaque('Fish-scale tile',c,[(a*side,b) for a,b in outline],.097,rot=(-pi/2,0,0))
    for i in range(9):
        plaque('Ridge cap',pink if i%2 else 0xe7497d,
               [(-.183,-.021),(-.156,.069),(-.07,.118),(.07,.118),(.156,.069),(.183,-.021),
                (.111,-.043),(0,.014),(-.111,-.043)],.343,(0,3.55,(i-4)*.338),.012)
    # Folded ribbon with a recessed lining and forked ends.
    for s in [-1,1]:
        with move((0,3.412,1.619)):
            ribbon=[(.042,.038),(.19,.162),(.372,.221),(.46,.179),(.467,.02),
                    (.409,-.101),(.27,-.116),(.135,-.046),(.043,-.022)]
            for dz,color,scale in [(0,berry,1.08),(.035,pink,1),(.097,rose,.79)]:
                plaque('Ribbon fold',color,[(s*x*scale,y*scale) for x,y in ribbon],.106,(0,0,dz),.017)
            plaque('Pleat',berry,[(s*x,y) for x,y in [(.053,.01),(.335,.085),(.314,-.018)]],.021,(0,0,.152))
            plaque('Ribbon tail',berry,[(s*x,y) for x,y in [(.019,.024),(.233,-.06),(.423,-.309),
                     (.291,-.277),(.253,-.375),(.142,-.232)]],.074,(0,0,.004),.009)
    heart=[(0,.067),(-.051,.113),(-.107,.105),(-.138,.051),(-.117,-.015),(0,-.149),
           (.117,-.015),(.138,.051),(.107,.105),(.051,.113)]
    plaque('Gold locket',gold,heart,.082,(0,3.43,1.793),.022)
    plaque('Porcelain',ivory,[(x*.78,y*.77) for x,y in heart],.04,(0,3.43,1.842),.016)
