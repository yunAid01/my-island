import * as T from 'three'
import {frontPort} from '../../world/shops/port-names.ts'
import {quay,quayBenches,quayBenchZ} from '../../world/cruise/quay.ts'
import {everyText} from '../../world/cruise/timetable.ts'
import {brick,cream,gold,lamps,lathe,navy,warm} from '../grand-station/kit.ts'
import {bench} from '../hill-harbour/pier.ts'
import {pier} from '../../world/cruise/pier.ts'
import {joiner} from '../parts/house-kit.ts'
import {wallSign} from '../shops/shop-room.ts'

/** Where people wait for the ship at 리스항구: a small stage with two benches
 *  under the harbour's name and how often a ship calls. */
export function waitingQuay(root:T.Object3D){
 const g=new T.Group(),k=joiner(877),{left,right,back,front,y}=quay,w=right-left,mid=(left+right)/2,d=front-back
 g.name='cruise-quay';root.add(g)
 const n=Math.round(d/.36);for(let i=0;i<n;i++)k.box(i%3?0xd59d64:0xc58a55,mid,y-.06,back+(i+.5)*d/n,w,.12,d/n-.02)
 for(const s of [back+.12,front-.12])k.box(0x8a5a3a,mid,y-.22,s,w,.2,.16)
 for(const x of [left+.2,right-.25])for(const s of [back+.2,front-.2]){k.pole(0x7d5238,x,y-2,s,.13,3.8);k.pole(0x2f8f86,x,y+.03,s,.17,.1)}
 // The benches are the ones of 언덕항구.
 k.within(0,y-pier.floor,0,{},()=>{for(const x of quayBenches)bench(k,x,quayBenchZ-.2,0)})
 for(const x of [left+.28,right-.28]){
  k.box(brick,x,y+.32,back+.3,.44,.64,.44);k.box(cream,x,y+.68,back+.3,.56,.1,.56)
  lathe(k,navy,x,y+.73,back+.3,[[0,0],[.13,0],[.13,.1],[.06,.22],[.055,2.5],[.12,2.6],[0,2.64]],10);k.ball(gold,x,y+3.42,back+.3,.1)
 }
 k.tube(navy,.05,[[left+.28,y+3.2,back+.3],[mid,y+3.72,back+.3],[right-.28,y+3.2,back+.3]])
 g.add(k.bake('cruise-quay-wood'));lamps(g,warm,[[left+.28,y+3.12,back+.62],[right-.28,y+3.12,back+.62]],.14,.4,1.9)
 for(const s of [-1,1]){
  const name=wallSign(g,frontPort,2.05,.62,mid,y+2.86,back+.3+s*.07,['#33475c','#eab54c','#fff4d2']),when=wallSign(g,everyText,2.05,.44,mid,y+2.3,back+.3+s*.07,['#1f8f8a','#eab54c','#fffbe8'])
  if(s<0)name.rotation.y=when.rotation.y=Math.PI
 }
 return g
}
