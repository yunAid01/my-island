import type * as T from 'three'
import type {IslandId} from '../../world/land/islands.ts'
import {retreatStage,retreats,type Retreat} from '../../world/travel/retreat.ts'
import {carve} from '../parts/carvings.ts'
import {forms} from '../parts/forms.ts'
import {group,batch,box,shape} from '../pets/toys.ts'
import {produce} from './retreat-produce.ts'

const wood=0x87462e,oak=0xd08849,gold=0xffbc4d,cream=0xfff3c4
const sides=[-1,1]
// The one bed of crops by the villa, from bare soil to a full basket.
export function garden(bed:T.Group,id:IslandId){
 const timber=group(bed),shoots=group(bed,0,.19),fruit=group(shoots)
 shoots.name='retreat-shoots'
 fruit.name='retreat-fruit'
 box(timber,wood,0,-.085,0,2.21,.23,1.83)
 const soil=box(timber,0x915336,0,.096,0,2.12,.191,1.76)
 for(const a of sides){
  box(timber,oak,a*1.106,.143,0,.111,.28,1.96)
  box(timber,wood,0,.143,a*.904,2.216,.28,.113)
  for(const b of sides){
   box(timber,oak,a*1.109,.184,b*.904,.18,.375,.18)
   box(timber,gold,a*1.109,.386,b*.904,.079,.038,.083)
  }
 }
 const leaves=group(shoots)
 for(let j=0;j<6;j++){
  const x=(j%3-1)*.658,z=j<3?-.422:.334
  box(leaves,0x487431,x,.256,z,.064,.53,.063)
  for(let k=0;k<5;k++){
   const branch=group(leaves,x,.121+k*.047,z)
   branch.rotation.y=k*2.37
   shape(branch,forms.leaf,k%2?0x408b42:0x9fc940,0,0,0,.58,.286,.421).rotation.z=-.38
  }
  produce(group(fruit,x,.567,z+.018),id)
 }
 const glint=carve('spark',bed,cream,.54,1.19,.12,.142,.211,.038)
 const basket=group(bed,-.52,.196,.488)
 basket.scale.setScalar(.68)
 for(const s of sides){
  box(basket,wood,s*.568,.277,0,.083,.55,.77)
  for(const y of [.131,.406])box(basket,oak,0,y,s*.39,1.19,.223,.058)
 }
 for(let k=0;k<4;k++)produce(group(basket,(k%2-.5)*.548,k===3?.69:.477,k<2?.145:-.154),id)
 const damp=box(bed,0x563730,0,soil.position.y+.102,0,2.13,.018,1.76)
 batch(timber);batch(leaves);batch(fruit);batch(basket)
 return (s:Retreat,t:number,now:number)=>{
  const stage=retreatStage(s,id,now),ready=stage==='ripe'
  const growth=s.watered?Math.min(1,Math.max(0,(now-s.watered)/(retreats[id].seconds*1000))):0
  shoots.visible=stage!=='empty';damp.visible=!!s.watered
  shoots.scale.y=stage==='seed'?.266:.46+.54*growth
  shoots.rotation.z=.024*Math.sin(t*1.72)
  fruit.visible=ready;glint.visible=ready
  glint.rotation.z=t*1.59
  basket.visible=stage==='empty'&&s.stock>0
 }
}
