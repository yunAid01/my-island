import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {gateHalf,parkGazebo,parkHedges,parkLamps,swingFrame as frame} from '../../../world/homestead/park-plan.ts'
import {gazeboBench,gazeboSides,swingBar} from '../../../world/homestead/park-seats.ts'
import {slope,type Joiner} from '../../parts/house-kit.ts'

export const oak=0xb67c4c,dark=0x8a5c3c,cream=0xfff3d8,stone=[0xe6dcc8,0xd2c6b2,0xcbbfae,0xddd1bb] as const
const leaf=[0x82b863,0x78ae5b] as const,rose=[0xff9fb0,0xffd37a,0xfff3e2],tiles=[0x5f9f93,0x69a99b,0x5a968b]
const {PI,cos,sin}=Math

// Welcome arch over each gate of the park, with the name on both faces.
export function arch(k:Joiner,stoneWork:Joiner,green:Joiner,y:number,gate:{x:number,z:number,yaw:number}){
 const half=gateHalf,at=(q:Joiner,build:()=>void)=>q.within(gate.x,y,gate.z,{ry:gate.yaw},build)
 at(stoneWork,()=>{for(const s of [-1,1]){stoneWork.box(stone[1],s*half,.2,0,.52,.5,.52,undefined,.02);stoneWork.box(stone[0],s*half,.49,0,.6,.1,.6,undefined,.02)}})
 const bend=(a:number,high:number)=>[-half*cos(a),high+half*.62*sin(a)] as const
 at(green,()=>{for(let i=0;i<=24;i++){const [u,h]=bend(PI*(i+.6)/25.2,3.05);green.ball(leaf[i%2]!,u,h,0,.19,.17,.21)}})
 at(k,()=>{
  for(const s of [-1,1]){k.box(oak,s*half,1.72,0,.28,2.4,.28);k.box(cream,s*half,.62,0,.36,.12,.36);k.box(cream,s*half,2.94,0,.38,.1,.38)}
  // The bent beams land on both posts, and the board hangs under them on straps.
  for(const e of [-.09,.09])k.tube(oak,.075,Array.from({length:9},(_,i):[number,number,number]=>{const [u,h]=bend(PI*i/8,2.92);return [u,h,e]}),7)
  for(let i=0;i<=24;i+=2){const [u,h]=bend(PI*(i+.6)/25.2,3.1);for(const e of [-1,1])k.ball(rose[i/2%3]!,u,h,e*.19,.07)}
  k.box(oak,0,2.92,0,half*2,.13,.13)
  for(const u of [-.95,.95])k.box(dark,u,2.8,0,.09,.16,.04)
  k.box(dark,0,2.45,0,2.8,.66,.1,undefined,.03)
 })
}
export function gazebo(k:Joiner,stoneWork:Joiner,y:number){
 const {x,z,r}=parkGazebo
 k.within(x,y,z,{},()=>{
  // Six wedges of boards, flush with the lawn so nobody trips.
  for(let j=0;j<6;j++)k.within(0,0,0,{ry:j*PI/3},()=>{for(let i=0;i<7;i++){const d=.17+i*.29;k.box(i%2?0xd9aa76:0xcf9d68,0,-.015,d,d*1.155+.12,.07,.27,undefined,.06)}})
  for(let j=0;j<6;j++){
   const a=j*PI/3,u=r*cos(a),v=r*sin(a)
   stoneWork.pole(stone[0],x+u,y+.12,z+v,.21,.28);k.pole(cream,u,1.32,v,.095,2.3);k.pole(oak,u,2.38,v,.15,.12)
  }
  for(let j=0;j<6;j++){
   const a=(j+.5)*PI/3,ap=r*.866
   k.within(ap*cos(a),0,ap*sin(a),{ry:PI/2-a},()=>{
    k.box(oak,0,2.48,0,r+.1,.16,.16)
    for(const s of [-1,1])k.box(cream,s*(r/2-.26),2.28,0,.09,.52,.07,{rz:s*.75})
    if(j===1||j===4)return
    k.box(oak,0,.86,0,r-.12,.09,.13);k.box(cream,0,.2,0,r-.12,.07,.08)
    for(let i=-4;i<=4;i++)k.box(cream,i*.22,.53,0,.055,.62,.05)
   })
  }
  // A bench against each railing, looking in.
  for(const a of gazeboSides)k.within(gazeboBench*cos(a),0,gazeboBench*sin(a),{ry:PI/2-a},()=>{
   k.box(oak,0,.33,.02,1.5,.09,.46,undefined,.04);k.box(0x8fc9b8,0,.385,.02,1.4,.05,.4,undefined,.04)
   for(const s of [-1,1])k.box(dark,s*.6,.14,.02,.1,.3,.36)
  })
  const line=slope(r+.62,1.5,7,.28)
  k.spire({line,y:2.5,colors:tiles,tile:'round',step:.36})
  k.ball(0xeab54c,0,4.08,0,.15);k.cone(0xeab54c,0,4.3,0,.07,.32)
  // The lantern hangs from the peak on its own chain.
  k.pole(0x4c5a66,0,3.2,0,.018,1.5);k.cone(0x33505e,0,2.5,0,.2,.16);k.pole(0x4c5a66,0,2.14,0,.12,.04)
 })
}
export function swingPosts(k:Joiner,stoneWork:Joiner,y:number,{x,z}:{x:number,z:number}){
 const {leg,foot,gap}=frame,top=y+swingBar+.09
 k.pole(oak,x,top,z,.085,leg*2+.3,{rz:PI/2})
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   k.tube(cream,.075,[[x+s*(leg-.08),top,z],[x+s*(leg-.04),(top+y)/2,z+f*foot/2],[x+s*leg,y-.06,z+f*foot]],7)
   stoneWork.pole(stone[0],x+s*leg,y+.03,z+f*foot,.17,.12)
  }
  k.box(oak,x+s*(leg-.045),y+1.05,z,.07,.08,foot*1.15);k.ball(0xeab54c,x+s*(leg+.17),top,z,.12)
 }
 for(const s of [-1,1])for(const e of [-.76,.76])k.pole(0x4c5a66,x+s*gap+e,top,z,.1,.07,{rz:PI/2})
}
export function lampPosts(k:Joiner,stoneWork:Joiner,y:number){
 return parkLamps.map(([x,z]):[number,number,number]=>{
  stoneWork.pole(stone[1],x,y+.08,z,.17,.2);k.pole(0x4c5a66,x,y+1.15,z,.05,2.1)
  k.pole(0x4c5a66,x,y+2.17,z,.13,.05);k.cone(0x33505e,x,y+2.6,z,.24,.2)
  for(const s of [-1,1])k.pole(0x4c5a66,x+s*.12,y+2.34,z,.014,.34)
  return [x,y+2.33,z]
 })
}
// Box hedges with straight tops, clipped in even lengths, a taller block at each end.
export function hedges(green:Joiner,y:number){
 const block=new RoundedBoxGeometry(1,1,1,1,.12)
 for(const [x,z,w,d] of parkHedges){
  const long=w>d,half=long?w:d,wide=long?d:w,n=Math.round(half*2/2.1),size=half*2/n
  green.within(x,y,z,{ry:long?0:PI/2},()=>{
   for(let i=0;i<n;i++)green.put(block.clone().scale(size+.03,.74,wide*2),leaf[i%2]!,(i+.5)*size-half,.34,0,undefined,.03)
   for(const s of [-1,1])green.put(block.clone().scale(.72,.98,.72),leaf[1],s*(half-.1),.46,0,undefined,.02)
  })
 }
 block.dispose()
}
