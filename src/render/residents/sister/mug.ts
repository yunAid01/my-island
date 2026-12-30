import type * as T from 'three'
import {batch,box,group,oval,shape} from '../../pets/toys.ts'
import {CylinderGeometry} from 'three'
const glass=new CylinderGeometry(1,.9,1,18)
// The golden mug from the drawing, foam heaped over the rim.
export function mug(hand:T.Object3D){
 const g=group(hand,-.02,.05,.13)
 g.name='sister-mug'
 shape(g,glass,0xffcf3a,0,.06,0,.125,.29,.125)
 for(const x of [-.07,0,.07])box(g,0xf0ae22,x,.05,.112-Math.abs(x)*.28,.018,.22,.02)
 for(const [x,y,z,r] of [[0,.23,0,.12],[-.08,.24,.04,.075],[.08,.235,.03,.08],[.01,.29,-.01,.08],[-.05,.22,-.08,.07]] as const)oval(g,0xfff8df,x,y,z,r,r*.8,r)
 for(const [y,h] of [[.13,.03],[-.01,.03]] as const)box(g,0xffdc6a,-.155,y,0,.09,h,.04)
 box(g,0xffdc6a,-.195,.06,0,.03,.17,.04)
 batch(g)
 return g
}
