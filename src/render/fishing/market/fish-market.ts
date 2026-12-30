import {rise,span} from '../../../world/harbor/harbor.ts'
import {fishMarketSite,heldFish} from '../../../world/fishing/market/fish-market.ts'
import {group} from '../../pets/toys.ts'
import {grillFishModel} from './fish-grill.ts'
import type * as T from 'three'

// What the player has caught, on the middle counter. The hall itself is built
// with the market square (market-square/index.ts).
export function fishMarketView(home:T.Object3D){
 const {x,z}=fishMarketSite,root=group(home,x/span,0,z/span);root.scale.set(1/span,1/rise,1/span);root.name='fish-market'
 const slots=[-1,0,1].map(i=>group(root,i*.6,1.22,1.18))
 let stamp=''
 return {tick(catches:ReturnType<typeof heldFish>){
  const list=catches.slice(0,3),next=list.map(f=>f.name).join('|')
  if(next===stamp)return
  stamp=next
  slots.forEach((slot,i)=>{
   slot.clear()
   const f=list[i]
   if(f){const model=grillFishModel(slot,f.color,false);model.rotation.y=.64;model.scale.setScalar(.8)}
  })
 }}
}
