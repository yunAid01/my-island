import * as T from 'three'
import {clay} from '../newcomers/clay.ts'
import {cloth} from '../../folk-materials.ts'
import type {View} from '../../../world/residents/painter/day.ts'

// A folding easel. The canvas looks back at the painter and shows the view as
// a few thick strokes; one picture per place, made when it is first needed.
const strokes:Record<View,readonly (readonly [color:number,x:number,y:number,w:number,h:number])[]>={
 pond:[[0xbfe3f2,0,.24,.36,.1],[0x9dc98a,0,.1,.38,.05],[0x6fb7d6,0,-.08,.3,.13],[0xe8f6fa,-.08,-.05,.08,.02],[0x4f9a5f,.24,.02,.03,.12],[0xf2a7b8,.1,-.12,.04,.025]],
 market:[[0xfbe3a8,0,.2,.38,.13],[0xc88a5a,-.2,.02,.12,.12],[0xe58a5c,.02,.04,.12,.15],[0x8fb4d8,.23,.01,.1,.11],[0xf6d568,-.1,.2,.03,.03],[0xf6d568,.14,.22,.03,.03],[0xd9c08a,0,-.2,.38,.09]],
 sea:[[0xfbd9b8,0,.23,.38,.1],[0x5fa3cf,0,.02,.38,.12],[0x3f82b4,0,-.17,.38,.1],[0xfff6dc,.12,.05,.07,.014],[0xfff6dc,.05,-.03,.1,.014],[0xfff6dc,.14,-.11,.13,.014],[0xffffff,-.18,.13,.035,.05]],
 street:[[0xcfe6f2,0,.24,.38,.09],[0xd96a5a,-.24,.08,.09,.08],[0xf2c25a,-.05,.1,.09,.09],[0x6fae9a,.14,.07,.09,.08],[0xf4ead2,0,-.05,.36,.07],[0xc9b48a,0,-.2,.38,.09]]
}
export function easel(parent:T.Object3D){
 const cache=new Map<View,T.Group>()
 let shown:T.Group|undefined
 function build(view:View){
  const one=new T.Group(),c=clay(cloth),wood=0xb98650
  one.name='easel-'+view
  for(const s of [-1,1])c.sweep(wood,[[s*.1,1.5,.03],[s*.22,.8,-.05],[s*.36,.02,-.14]],.026)
  c.sweep(wood,[[0,1.48,.05],[0,.8,.24],[0,.02,.46]],.026);c.sweep(wood,[[-.42,.72,-.1],[0,.72,-.11],[.42,.72,-.1]],.035)
  c.rings(0xfffaf0,[[.76,.34,.03,0,-.05],[1.4,.34,.03,0,0]],20,.3)
  for(const [i,[color,x,y,w,h]] of strokes[view].entries())c.bead(color,-x*.86,1.08+y*.86,-.062+y*.078-i*.004,w*.86,h*.86,.022)
  c.finish(one,'easel-wood');parent.add(one);cache.set(view,one)
  return one
 }
 return {
  // The yaw is the painter's, so the picture faces the other way: to them.
  show(view:View,x:number,y:number,z:number,yaw:number){
   const one=cache.get(view)??build(view)
   if(shown&&shown!==one)shown.visible=false
   shown=one;one.visible=true;one.position.set(x,y,z);one.rotation.y=yaw
  },
  hide(){if(shown)shown.visible=false}
 }
}
