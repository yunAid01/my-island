// What each seat owns and wears.
import type {Profile} from '../profile.ts'
import {islandStorage} from '../island-storage.ts'
import {wardrobe,changeClothes,chooseHat,type Wardrobe} from '../../world/player-clothes.ts'
import type {Settlement} from '../../world/settlement.ts'

export function tailorBook(profile:Profile|null,home:Settlement,save:()=>void){
 const key=(i:number)=>'kkuik.wardrobe.v1.'+i
 const local=new Map<number,Wardrobe>()
 const empty=wardrobe()
 function read(owner:number,refresh=false){
  if(profile)return profile.state.role===owner?profile.state.wardrobe??empty:empty
  let rack=local.get(owner)
  if(!rack||refresh){
   try{rack=wardrobe(JSON.parse(islandStorage.getItem(key(owner))??'null'))}
   catch{rack??=wardrobe()}
   local.set(owner,rack)
  }
  return rack
 }
 function apply(owner:number,index:number,hatOnly=false){
  if(profile&&(profile.state.role!==owner||profile.locked()))return 'locked'
  const next=wardrobe(read(owner,true))
  if(index===(hatOnly?next.hat??next.wearing:next.wearing))return 'same'
  const stock={...home,stock:[...home.stock]}
  if(!(hatOnly?chooseHat(next,index):changeClothes(stock,next,index)))return 'short'
  if(profile)profile.state.wardrobe=next
  else{
   try{islandStorage.setItem(key(owner),JSON.stringify(next))}
   catch{return 'storage'}
   local.set(owner,next)
  }
  home.miles=stock.miles
  if(stock.mine)home.mine=stock.mine
  home.wood=stock.wood
  home.stock=stock.stock
  save()
  return 'saved'
 }
 return {read,apply}
}
