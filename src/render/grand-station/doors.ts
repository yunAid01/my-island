import * as T from 'three'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {litGlass} from '../parts/window-glow.ts'
import {bricks} from './hall.ts'
import {copper,cream,gold,navy,trim,warm} from './kit.ts'

/** The middle doorway: half its width, its sill and its height. */
export const doorway={half:.7,sill:.5,high:2.55,front:2.2,deep:2.5} as const
// The brick front with a real porch behind the middle doors, so that one can
// see into the light when they open and walk in.
export function porch(k:Joiner,g:T.Group){
 const {half,sill,high,front,deep}=doorway,w=(7-half*2)/2,mid=front-deep/2
 for(const s of [-1,1])bricks(k,s*(half+w/2),sill,.1,w,6.7,4.2)
 bricks(k,0,sill+high,.1,half*2,6.7-high,4.2)
 for(let i=0;i<5;i++)k.box(i%2?0xe8d3a8:0xc98f5e,0,sill+.02,front-deep*(i+.5)/5,half*2,.06,deep/5)
 for(const s of [-1,1]){k.box(cream,s*(half+.02),sill+high/2,mid,.08,high,deep);k.box(copper,s*(half-.03),sill+.42,mid,.05,.84,deep)}
 k.box(trim,0,sill+high,mid,half*2,.08,deep)
 const glow=new T.Mesh(new T.PlaneGeometry(half*2,high));glow.position.set(0,sill+high/2,front-deep+.03);litGlass(glow,0xffe3ab,.35,1.1);g.add(glow)
 k.box(navy,0,sill+high/2,front-deep+.05,.07,high,.05);k.box(navy,0,sill+1.02,front-deep+.05,half*2,.07,.05)
}
/** Two leaves that swing in; `set(1)` is wide open. */
export function frontDoors(g:T.Group){
 const {half,sill,high,front}=doorway,wide=half-.03
 const leaves=[-1,1].map(s=>{
  const hinge=new T.Group(),k=joiner(271+s),x=-s*wide/2
  k.box(navy,x,high/2,0,wide,high-.03,.09)
  for(const e of [-1,1]){k.box(copper,x,.42,e*.05,.5,.56,.04);k.pole(gold,-s*(wide-.09),1.2,e*.09,.026,.55);for(const y of [.98,1.42])k.box(gold,-s*(wide-.09),y,e*.06,.05,.05,.07)}
  k.box(gold,x,.08,.05,wide-.06,.1,.02)
  hinge.add(k.bake('harbour-door'))
  for(const e of [0,1]){const pane=new T.Mesh(new T.PlaneGeometry(.46,1.45));pane.position.set(x,1.56,e?-.052:.052);pane.rotation.y=e*Math.PI;litGlass(pane,warm,.1,1.05);hinge.add(pane)}
  hinge.position.set(s*half,sill+.02,front+.02);g.add(hinge);return hinge
 })
 return {set(open:number){leaves.forEach((leaf,i)=>{leaf.rotation.y=(i?-1:1)*open*1.62})}}
}
