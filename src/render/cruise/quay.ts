import * as T from 'three'
import {frontPort,hillPort} from '../../world/shops/port-names.ts'
import {quay,quayBenchWide,quayBenches,quayBenchZ} from '../../world/cruise/quay.ts'
import {everyText} from '../../world/cruise/timetable.ts'
import {lamps,lathe,warm} from '../grand-station/kit.ts'
import {blue,brass,railing,stone} from '../harbor-town/masonry.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {pierPost,pierStage} from '../shops/stall-deck.ts'
import {wallSign} from '../shops/shop-room.ts'

const rim=new T.TorusGeometry(.24,.035,6,24)
/** One long white bench on blue iron, its seat as high as every other. */
function bench(k:Joiner,x:number,z:number,w:number){
 k.within(x,0,z,{},()=>{
  for(let i=0;i<3;i++)k.box(i===1?stone.warm:stone.white,0,.45,.02+i*.16,w,.06,.14)
  for(let i=0;i<2;i++)k.box(i?blue.roof:stone.white,0,.66+i*.2,-.1-.03*i,w,.15,.05)
  for(const e of [-1,0,1]){const u=e*(w/2-.14);k.box(blue.deep,u,.21,.18,.07,.42,.42);k.box(blue.deep,u,.66,-.15,.06,.5,.05)}
  for(const e of [-1,1]){const u=e*(w/2-.05);k.box(blue.deep,u,.6,.42,.05,.28,.05);k.box(brass,u,.75,.14,.08,.05,.62)}
 })
}
/** Where people wait for the ship at 리스항구: a small stage in the white and
 *  blue of the harbour, its bench under the harbour's name, where the ship goes
 *  and how often it calls. */
export function waitingQuay(root:T.Object3D){
 const g=new T.Group(),k=joiner(877),{left,right,back,front,y}=quay,mid=(left+right)/2,posts=[left+.3,right-.32],z=back+.3
 g.name='cruise-quay';root.add(g)
 k.within(0,y,0,{},()=>{
  pierStage(k,{left,right,back,front},1)
  bench(k,(quayBenches[0]+quayBenches[1])/2,quayBenchZ-.2,quayBenchWide)
  railing(k,left+.18,back+.8,left+.18,front-.2);pierPost(k,right-.24,front-.2)
  // Two iron posts on white stone carry the boards and the ship's wheel.
  for(const x of posts){
   k.box(stone.white,x,.28,z,.46,.56,.46);k.box(blue.roof,x,.6,z,.56,.1,.56);k.box(brass,x,.67,z,.4,.05,.4)
   lathe(k,blue.deep,x,.69,z,[[0,0],[.13,0],[.13,.1],[.06,.22],[.055,2.54],[.12,2.64],[0,2.68]],10);k.ball(brass,x,3.44,z,.1)
  }
  k.tube(blue.deep,.05,[[posts[0]!,3.24,z],[mid,3.72,z],[posts[1]!,3.24,z]])
  k.put(rim,brass,mid,3.98,z);k.ball(blue.roof,mid,3.98,z,.08)
  for(let i=0;i<4;i++)k.box(brass,mid,3.98,z,.035,.66,.035,{rz:i*Math.PI/4})
 })
 g.add(k.bake('cruise-quay-wood'));lamps(g,warm,posts.map(x=>[x,y+3.12,z+.32] as const),.14,.4,1.9)
 for(const s of [-1,1])for(const [text,h,at,ink] of [[frontPort,.56,3.02,'#23508a'],[hillPort+' 가는 배',.42,2.5,'#fffaf0'],[everyText,.36,2.08,'#3a7fc4']] as const){
  const sign=wallSign(g,text,2.05,h,mid,y+at,z+s*.07,ink==='#fffaf0'?[ink,'#e9b44a','#23508a']:[ink,'#e9b44a','#fff8e6'])
  if(s<0)sign.rotation.y=Math.PI
 }
 return g
}
