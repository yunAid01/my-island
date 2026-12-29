import * as T from 'three'
import {hedgeZ,parkArch,parkGazebo,parkHedges,parkLamps,parkSwing} from '../../../world/homestead/hill-park.ts'
import {gazeboBench,gazeboSides,swingBar} from '../../../world/homestead/park-seats.ts'
import {slope,type Joiner} from '../../house-kit.ts'

export const oak=0xb67c4c,dark=0x8a5c3c,cream=0xfff3d8,stone=[0xe6dcc8,0xd2c6b2,0xcbbfae,0xddd1bb] as const
const leaf=[0x6fa055,0x7fb062,0x5f914c],rose=[0xff9fb0,0xffd37a,0xfff3e2],tiles=[0x5f9f93,0x6dae9f,0x548d83]
const {PI,cos,sin}=Math

// Welcome arch over the east lane; the board faces whoever comes from the stairs.
export function arch(k:Joiner,y:number){
 const {x,z,half}=parkArch
 for(const s of [-1,1]){
  const v=z+s*half
  k.stones(stone[1],x,y-.05,v,.56,.5,.56,2,.26)
  k.box(stone[0],x,y+.49,v,.64,.1,.64,undefined,.04)
  k.box(oak,x,y+1.62,v,.24,2.2,.24);k.box(cream,x,y+2.74,v,.34,.1,.34)
  for(let i=0;i<11;i++){
   const a=i*1.15,h=y+.62+i*.2
   k.ball(leaf[i%3]!,x+.15*cos(a),h,v+.15*sin(a),.15,.12,.15)
   if(i%3===1)k.ball(rose[i%2]!,x+.25*cos(a),h+.03,v+.25*sin(a),.075)
  }
 }
 // The bent beam lands on both posts, and the board hangs under it on straps.
 const bend=(r:number,u=0)=>Array.from({length:9},(_,i):[number,number,number]=>{const a=PI*i/8;return [x+u,y+2.72+r*.62*sin(a),z-r*cos(a)]})
 for(const u of [-.09,.09])k.tube(oak,.075,bend(half,u),7)
 for(let i=1;i<14;i++){
  const a=PI*i/14
  k.ball(leaf[i%3]!,x,y+2.8+half*.62*sin(a),z-half*cos(a),.19,.15,.2)
  if(i%2)k.ball(rose[i%3]!,x+(i%4===1?.17:-.17),y+2.86+half*.62*sin(a),z-half*cos(a),.085)
 }
 k.box(oak,x,y+2.72,z,.13,.13,half*2)
 for(const v of [-.8,.8])k.box(dark,x,y+2.6,z+v,.04,.16,.09)
 k.box(dark,x,y+2.27,z,.1,.58,2.3,undefined,.03)
}
export function gazebo(k:Joiner,y:number){
 const {x,z,r}=parkGazebo
 k.within(x,y,z,{},()=>{
  // Six wedges of boards, flush with the lawn so nobody trips.
  for(let j=0;j<6;j++)k.within(0,0,0,{ry:j*PI/3},()=>{for(let i=0;i<7;i++){const d=.17+i*.29;k.box(i%2?0xd9aa76:0xcf9d68,0,-.015,d,d*1.155+.12,.07,.27,undefined,.06)}})
  for(let j=0;j<6;j++){
   const a=j*PI/3,u=r*cos(a),v=r*sin(a)
   k.pole(stone[0],u,.12,v,.21,.28);k.pole(cream,u,1.32,v,.095,2.3);k.pole(oak,u,2.38,v,.15,.12)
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
export function swingFrame(k:Joiner,y:number){
 const {x,z,leg,foot}=parkSwing,top=y+swingBar+.09
 k.pole(oak,x,top,z,.085,leg*2+.3,{rz:PI/2})
 for(const s of [-1,1]){
  for(const f of [-1,1]){
   k.tube(cream,.075,[[x+s*(leg-.08),top,z],[x+s*(leg-.04),(top+y)/2,z+f*foot/2],[x+s*leg,y-.06,z+f*foot]],7)
   k.pole(stone[0],x+s*leg,y+.03,z+f*foot,.17,.12)
  }
  k.box(oak,x+s*(leg-.045),y+1.05,z,.07,.08,foot*1.15);k.ball(0xeab54c,x+s*(leg+.17),top,z,.12)
 }
 for(const s of [-1,1])for(const e of [-.76,.76])k.pole(0x4c5a66,x+s*parkSwing.gap+e,top,z,.1,.07,{rz:PI/2})
 // Worn earth under the feet.
 const worn=new T.CircleGeometry(1,20).rotateX(-PI/2).scale(.6,1,.95)
 for(const s of [-1,1])k.put(worn,0xb9a47c,x+s*parkSwing.gap,y+.012,z,undefined,0)
 worn.dispose()
}
export function lampPosts(k:Joiner,y:number){
 return parkLamps.map(([x,z]):[number,number,number]=>{
  k.pole(stone[1],x,y+.08,z,.17,.2);k.pole(0x4c5a66,x,y+1.15,z,.05,2.1)
  k.pole(0x4c5a66,x,y+2.17,z,.13,.05);k.cone(0x33505e,x,y+2.6,z,.24,.2)
  for(const s of [-1,1])k.pole(0x4c5a66,x+s*.12,y+2.34,z,.014,.34)
  return [x,y+2.33,z]
 })
}
export function hedges(k:Joiner,y:number){
 for(const [a,b] of parkHedges){
  const n=Math.round((b-a)/.42)
  for(let i=0;i<=n;i++){
   const x=a+(b-a)*i/n,w=.08*sin(i*2.7)
   k.ball(leaf[i%3]!,x,y+.3,hedgeZ,.36,.38+w,.4);k.ball(leaf[(i+1)%3]!,x+.1,y+.52+w,hedgeZ,.29,.27,.32)
   if(i%3===0)k.ball(rose[i%2]!,x,y+.62+w,hedgeZ+.29,.07)
  }
 }
}
