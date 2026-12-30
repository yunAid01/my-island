import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
import {arch,copper,cream,gold,lathe,navy,onion,trim} from '../grand-station/kit.ts'
import {pier} from '../../world/cruise/pier.ts'
import {oldBrick} from './masonry.ts'
import type {Spot} from './pier.ts'

const {crown,light,floor,bed,sea}=pier,PI=Math.PI
// A round bandstand where the walk turns to the berths.
export function pavilion(k:Joiner,bulbs:Spot[]){
 const {u,v,r}=crown
 k.within(u,0,v,{},()=>{
  lathe(k,oldBrick,0,bed,0,[[0,0],[r-.25,0],[r-.35,-bed-1.1],[r,-bed-.3],[0,-bed-.3]],30)
  for(const y of [sea+.1,-4.6,-2.2])lathe(k,y===sea+.1?trim:cream,0,y,0,[[r-.4,0],[r-.12,0],[r-.12,.26],[r-.4,.26]],30)
  lathe(k,trim,0,-.36,0,[[0,0],[r+.12,0],[r+.2,.3],[r+.05,.64],[0,.64]],36)
  // Star of inlaid wood on the floor.
  k.pole(0xd3a06b,0,floor+.01,0,r-.5,.05);k.pole(cream,0,floor+.02,0,1.5,.06)
  for(let i=0;i<8;i++)k.within(0,floor+.055,0,{ry:i*PI/4},()=>k.box(i%2?0xc9503f:copper,.62,0,0,i%2?.8:1.2,.03,.2))
  // Eight columns, brackets and a hanging lamp in every bay.
  for(let i=0;i<8;i++){
   const a=(i+.5)*PI/4,x=(r-.42)*Math.cos(a),z=(r-.42)*Math.sin(a)
   lathe(k,cream,x,floor,z,[[0,0],[.3,0],[.3,.24],[.16,.36],[.13,3.1],[.26,3.32],[.26,3.5],[0,3.5]],12);lathe(k,gold,x,floor+.36,z,[[.17,0],[.2,.04],[.17,.09]],12)
   const b=a+PI/8,px=(r-.6)*Math.cos(b),pz=(r-.6)*Math.sin(b),open=i===3||i===5||i===1
   k.within(px,floor,pz,{ry:PI/2-b},()=>{
    arch(k,copper,0,2.72,0,1.28,.12,11,gold,.12)
    if(!open){for(const y of [.18,.62,1])k.box(0x2b6d68,0,y,0,2.5,.07,.07);for(let j=-4;j<=4;j++)k.box(0x2b6d68,j*.28,.6,0,.045,.8,.045)}
    k.pole(navy,0,3.35,0,.02,.5);k.ball(gold,0,3.1,0,.09)
   })
   bulbs.push([u+px,floor+2.92,v+pz])
  }
  lathe(k,trim,0,floor+3.5,0,[[0,0],[r,0],[r+.16,.16],[r+.16,.3],[0,.36]],32)
  lathe(k,copper,0,floor+3.8,0,[[r+.3,0],[r+.1,.22],[r*.82,.95],[r*.55,1.7],[r*.3,2.12],[0,2.2]],40,p=>Math.floor(Math.atan2(p.z,p.x)/PI*16+32)%2?1.16:.92)
  lathe(k,cream,0,floor+5.8,0,[[0,0],[.95,0],[.95,.14],[.72,.2],[.72,1],[.95,1.08],[.95,1.2],[0,1.2]],20)
  for(let i=0;i<8;i++){const a=i*PI/4;k.within(.72*Math.sin(a),floor+6.4,.72*Math.cos(a),{ry:a},()=>k.box(0xffdf9c,0,0,.01,.3,.52,.04))}
  onion(k,0,floor+6.98,0,.72)
 })
}
// The harbour light on the last pier, banded red and white.
export function harbourLight(k:Joiner,bulbs:Spot[]){
 const {u,v,r}=light,red=0xc9503f
 k.within(u,0,v,{},()=>{
  lathe(k,oldBrick,0,bed,0,[[0,0],[r,0],[r-.1,-bed-.7],[r+.12,-bed-.25],[r+.12,-bed+floor],[0,-bed+floor]],28)
  lathe(k,trim,0,sea-.5,0,[[r-.2,0],[r+.2,0],[r+.2,.8],[r-.2,.8]],28);lathe(k,cream,0,-3,0,[[r-.2,0],[r+.03,0],[r+.03,.24],[r-.2,.24]],28)
  const wide=(h:number)=>1.32-.075*h
  for(let i=0;i<5;i++)lathe(k,i%2?cream:red,0,floor+i*1.5,0,[[0,0],[wide(i*1.5),0],[wide(i*1.5+1.5),1.5],[0,1.5]],24)
  k.box(copper,0,floor+.95,wide(1)+.0,.8,1.9,.2);arch(k,cream,0,floor+1.9,wide(1.9),.42,.16,7,cream,.2);k.ball(gold,.24,floor+.95,wide(1)+.13,.05)
  for(const [h,a] of [[3.7,.4],[5.4,-.5]] as const)k.within(0,floor+h,0,{ry:a},()=>{k.box(0xffdf9c,0,0,wide(h)+.01,.32,.55,.08);k.box(trim,0,-.33,wide(h)+.05,.5,.09,.14)})
  const top=floor+7.5
  lathe(k,trim,0,top,0,[[0,0],[.8,0],[1.25,.24],[1.25,.36],[0,.36]],24)
  for(let i=0;i<12;i++){const a=i*PI/6;k.pole(navy,1.16*Math.cos(a),top+.72,1.16*Math.sin(a),.03,.75)}
  const ring=new T.TorusGeometry(1.16,.04,5,28);k.put(ring,gold,0,top+1.1,0,{rx:PI/2});ring.dispose()
  lathe(k,navy,0,top+.36,0,[[0,0],[.62,0],[.62,.2],[0,.2]],16);for(let i=0;i<6;i++){const a=i*PI/3;k.pole(navy,.6*Math.cos(a),top+1.1,.6*Math.sin(a),.035,1.2)}
  lathe(k,copper,0,top+1.68,0,[[.86,0],[.7,.26],[.3,.66],[.08,.82],[0,.84]],24);lathe(k,gold,0,top+2.46,0,[[0,0],[.1,.03],[.13,.16],[.03,.3],[.02,.8],[0,.82]],10)
 })
 bulbs.push([u,floor+8.62,v])
}
