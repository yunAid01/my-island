import * as T from 'three'
import type {Joiner} from '../house-kit.ts'
import {brass,cream,darkOak,hoop,iron,oak,panes,vault,type Panes,railJoiner} from './parts.ts'
import {axle} from './running-gear.ts'

export const coachLength=5.9,coachFloor=.86
const half=1.08,ends=2.62
// Two bays of facing benches. These heads are wide, so one friend to a bench
// and the four of them fill a coach. `y` is the top of the cushion.
export const coachSeats=[-1.98,-.62,.62,1.98].map((z,i)=>({x:0,y:coachFloor+.36,z,yaw:i%2?Math.PI:0}))
function bench(k:Joiner,z:number,back:number,cloth:number){
 k.box(oak,0,coachFloor+.27,z,1.86,.07,.46);k.box(cloth,0,coachFloor+.33,z,1.78,.07,.42)
 for(const s of [-1,1]){k.box(darkOak,s*.78,coachFloor+.13,z,.08,.26,.38);k.box(darkOak,s*.86,coachFloor+.56,z+back*.24,.07,.66,.08,{rx:back*.12})}
 for(let i=0;i<4;i++)k.box(i%2?oak:0xa87449,0,coachFloor+.46+i*.13,z+back*(.23+.016*i),1.78,.1,.045,{rx:back*.12},.05)
}
function body(k:Joiner,color:number,tail:boolean,glow:Panes){
 const shade=new T.Color(color).multiplyScalar(.78).getHex()
 k.box(darkOak,0,coachFloor-.1,0,2.1,.16,coachLength-.3)
 for(let i=0;i<11;i++)k.box(i%2?oak:0xa97a4d,0,coachFloor-.01,(i-5)*.5,2.04,.05,.485,undefined,.07)
 for(const s of [-1,1]){
  // Low panelled sides, open in the middle where everyone steps in.
  for(const e of [-1,1]){
   const z=e*(ends+.48)/2,l=ends-.48
   k.box(color,s*half,coachFloor+.33,z,.07,.7,l);k.box(oak,s*half,coachFloor+.71,z,.15,.06,l+.04);k.box(shade,s*half,coachFloor+.02,z,.09,.1,l)
   for(let i=0;i<3;i++){const c=z+(i-1)*l/3;k.box(cream,s*(half+.04),coachFloor+.36,c,.012,.4,l/3-.16);k.box(color,s*(half+.046),coachFloor+.36,c,.014,.33,l/3-.23)}
   k.box(brass,s*(half+.045),coachFloor+.64,z,.012,.025,l)
  }
  for(const z of [-ends,-1.55,-.48,.48,1.55,ends]){
   k.box(cream,s*half,coachFloor+1.18,z,.085,1.62,.085)
   for(const e of [-1,1])if(Math.abs(z+e*.2)<ends)k.box(cream,s*half,coachFloor+1.83,z+e*.14,.055,.055,.34,{rx:e*.75})
  }
  k.box(cream,s*half,coachFloor+1.99,0,.1,.12,ends*2+.1)
  // Step and grab rails at the door.
  k.box(iron,s*(half+.12),.45,0,.3,.05,.86);for(const e of [-1,1]){k.box(iron,s*(half+.02),.6,e*.36,.04,.34,.04);k.pole(brass,s*(half+.07),coachFloor+.86,e*.48,.02,.62)}
  // Scalloped canvas under the eaves.
  k.within(s*(half+.13),coachFloor+2.0,0,{ry:s*Math.PI/2},()=>k.valance([color,cream],0,0,0,ends*2+.2,18,.2))
 }
 for(const e of [-1,1]){
  const deck=tail&&e<0
  if(!deck){k.box(color,0,coachFloor+.33,e*ends,2.1,.7,.07);k.box(oak,0,coachFloor+.71,e*ends,2.14,.06,.13)}
  else for(let i=0;i<9;i++)k.pole(iron,(i-4)*.25,coachFloor+.38,-ends-.2,.02,.72)
  if(deck){k.pole(brass,0,coachFloor+.75,-ends-.2,.032,2.1,{rz:Math.PI/2});k.box(oak,0,coachFloor-.04,-ends-.12,2.06,.08,.3)}
  k.box(iron,0,.62,e*(coachLength/2-.02),.13,.12,.24);k.box(darkOak,0,.66,e*(coachLength/2-.16),1.96,.2,.12)
  for(const s of [-1,1])k.pole(iron,s*.72,.66,e*(coachLength/2-.04),.1,.12,{rx:Math.PI/2})
 }
 // Curved roof with a raised lantern strip along the ridge.
 vault(k,cream,half+.2,.42,coachFloor+2.16,ends*2+.62,.08);vault(k,color,half+.22,.42,coachFloor+2.14,.08,.1,ends+.3);vault(k,color,half+.22,.42,coachFloor+2.14,.08,.1,-ends-.3)
 k.box(color,0,coachFloor+2.58,0,.92,.2,ends*2-.3);vault(k,cream,.58,.16,coachFloor+2.73,ends*2-.1,.06)
 for(const s of [-1,1])for(let i=0;i<8;i++)glow.box(s*.465,coachFloor+2.6,(i-3.5)*.58,.012,.11,.4)
 for(const z of [-1.3,1.3]){k.pole(iron,0,coachFloor+2.12,z,.015,.3);k.cone(brass,0,coachFloor+1.99,z,.15,.12);glow.add(new T.SphereGeometry(.09,12,8),0,coachFloor+1.88,z)}
 if(tail)for(const s of [-1,1]){k.box(iron,s*.86,coachFloor+1.02,-ends-.08,.16,.24,.12);hoop(k,brass,s*.86,coachFloor+1.02,-ends-.145,.085,.018)}
}
export function openCoach(o:{color:number,cloth:number,tail?:boolean}){
 const root=new T.Group(),k=railJoiner(o.tail?89:83),glow=panes();root.name=o.tail?'island-tail-coach':'island-coach'
 body(k,o.color,!!o.tail,glow)
 for(const {z,yaw} of coachSeats)bench(k,z,yaw?1:-1,o.cloth)
 const bogies=[-1.75,1.75]
 for(const z of bogies)for(const s of [-1,1]){k.box(iron,s*.76,.4,z,.09,.16,1.3);for(const e of [-1,1])k.box(iron,s*.76,.3,z+e*.42,.12,.18,.18);for(let i=0;i<4;i++)k.box(0x5a6064,s*.77,.5+i*.035,z,.08,.03,.62-i*.13)}
 root.add(k.bake('coach-body'));glow.light(root)
 const source=axle(.27,iron,7),wheels=bogies.flatMap(z=>[-.42,.42].map(e=>{const m=new T.Mesh(source.geometry,source.material);m.position.set(0,.27,z+e);root.add(m);return m}))
 return {root,roll(distance:number){for(const m of wheels)m.rotation.x=distance/.27}}
}
