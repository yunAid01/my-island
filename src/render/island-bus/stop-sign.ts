import * as T from 'three'
import {lines} from '../../world/island-bus/lines/plan.ts'
import {disc,panes,railJoiner,turned} from '../island-rail/parts.ts'
import {stopFace} from './sign.ts'

const post=0x3a82ba,cream=0xfff6e0,cocoa=0x5b4033,yolk=0xffc83d
// The sign of a stop: a tall post by the kerb with everything on it hung like a
// flag to the side away from the road, square to it, so that whoever comes
// walking along reads it from afar. `away` is that side.
export function stopSign(name:string,seed:number,numbers:readonly number[],away:1|-1){
 const root=new T.Group(),k=railJoiner(900+seed),lamps=panes(),mid=away*.72;root.name='bus-stop'
 turned(k,cocoa,0,0,0,[[.26,0],[.26,.06],[.13,.12],[.07,.2],[.055,.24],[0,.24]],16)
 k.pole(post,0,1.72,0,.052,3.16);k.ball(yolk,0,3.36,0,.1,.1,.1)
 // Two rings in the colours of the lines at the height of the eyes.
 numbers.forEach((i,n)=>k.pole(lines[i]!.body,0,.62+n*.2,0,.068,.15))
 for(const y of [1.42,1.94,3.06])k.box(post,away*.1,y,0,.16,.05,.05,undefined,0)
 // The plate: a big yellow round with a bus on it.
 disc(k,cream,mid,2.62,0,.58,.09);disc(k,yolk,mid,2.62,0,.515,.12)
 for(const e of [1,-1])k.within(mid,2.62,0,{ry:e>0?0:Math.PI},()=>{
  k.box(post,0,.05,.068,.62,.42,.04,undefined,0)
  for(const x of [-.2,0,.2])k.box(cream,x,.13,.09,.16,.15,.02,undefined,0)
  k.box(cream,0,-.055,.09,.56,.035,.02,undefined,0);for(const x of [-.23,.23])k.box(yolk,x,-.105,.09,.07,.05,.02,undefined,0)
  for(const x of [-.18,.18])disc(k,cocoa,x,-.165,.062,.075,.03)
 })
 for(const e of [1,-1])lamps.add(new T.RingGeometry(.52,.575,40),mid,2.62,e*.047,e>0?0:Math.PI)
 // Below it the name of the stop, over the numbers on the colours of their lines.
 k.box(cocoa,mid,1.68,0,1.3,.62,.08,undefined,0)
 const front=stopFace(name,numbers,1.22,.54)
 for(const e of [1,-1]){const face=e>0?front:front.clone();face.position.set(mid,1.68,e*.043);face.rotation.y=e>0?0:Math.PI;root.add(face)}
 root.add(k.bake('bus-stop'));lamps.light(root,0xffe08a,.1,1);return root
}
