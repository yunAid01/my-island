import * as T from 'three'
import {railJoiner} from '../island-rail/parts.ts'
import {blue,brass,dome,stone,timber,turned} from '../harbor-town/masonry.ts'
import {bays,platform,shelter} from '../../world/island-bus/lines/depot.ts'
import {depotLines,lines} from '../../world/island-bus/lines/plan.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {cover} from '../people/walker-window.ts'
import {signFace} from './sign.ts'

// A platform beside every bay: four slim columns under a small blue dome, a
// bench that looks at the bus, and its number in the colour of the line.
export function busPlatforms(){
 const root=new T.Group(),k=railJoiner(741);root.name='bus-platforms'
 const long=platform.to-platform.from,middle=(platform.to+platform.from)/2,e=platform.half,edge=shelter.half+.26
 bays.forEach((bay,i)=>{
  const {body,num}=lines[depotLines[i]!]!,x=bay+platform.off,y=walkingGround('home',0,x,middle)??0
  k.within(x,y,0,{},()=>{
   // Flush paving with a stripe of the line's colour along the bus.
   k.box(stone.white,0,-.02,middle,e*2,.1,long,undefined,0);for(let a=0;a<5;a++)for(const b of [-1,1])k.box((a+b)%2?0xd9e6ee:stone.warm,b*.31,.02,platform.from+(a+.5)*long/5,.58,.05,long/5-.03,undefined,.03)
   k.box(body,-e+.07,.03,middle,.12,.05,long-.1,undefined,0)
   for(const s of [-1,1])for(const f of [-1,1])turned(k,stone.white,f*.5,.02,shelter.z+s*(shelter.half+.08),[[.12,0],[.12,.08],[.07,.16],[.06,2.05],[.11,2.14],[.11,2.2],[0,2.2]],12)
   k.box(stone.white,0,2.28,shelter.z,e*2+.24,.16,shelter.half*2+.66,undefined,.01);k.box(body,0,2.17,shelter.z,e*2+.28,.1,shelter.half*2+.7,undefined,0)
   dome(k,0,2.34,shelter.z,.62,.14,.2,.9)
   for(const u of [-.15,.01,.17])k.box(timber,shelter.back+u-.1,.49,shelter.z,.13,.06,shelter.half*2-.2,undefined,.06)
   for(const h of [.74,.92])k.box(timber,shelter.back+.2,h,shelter.z,.05,.12,shelter.half*2-.2,{rz:-.1},.06)
   for(const s of [-1,1])k.box(blue.deep,shelter.back-.05,.26,shelter.z+s*.85,.38,.42,.08)
   // The number stands on both ends of the roof, over everybody's head.
   for(const s of [-1,1]){const z=shelter.z+s*edge;k.box(body,0,2.66,z,1.14,.62,.1,undefined,0);k.box(blue.roof,0,2.99,z,1.22,.07,.14,undefined,0);for(const f of [-1,1])k.box(brass,f*.42,2.36,z,.06,.1,.08)}
  })
  for(const s of [1,-1]){const face=signFace(num,1,.5,'#fff6df','#4d3426');face.position.set(x,y+2.66,shelter.z+s*(edge+.053));face.rotation.y=s>0?0:Math.PI;root.add(face)}
 })
 root.add(k.bake('bus-platforms-body'));cover(root)
 return root
}
