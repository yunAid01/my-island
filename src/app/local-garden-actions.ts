import { gardenInteriorCanPlace } from '../world/construction/garden-interior.ts'
import { gardenAction,withdrawExhibit,growthStage,type Habitat,type Season } from '../world/construction/garden.ts'
import type { Context,State } from './local-workshop-save.ts'
export function gardenActions(c:Context,read:()=>State,save:(next:State)=>boolean,who:()=>string,season:()=>Season,gardenArgs:()=>{worldId:string,actor:string,now:number,revision:number}){
 const gardenInventory=()=>read().garden.inventory.filter(s=>s.owner===who())
 const gardenInteriorStock=()=>(read().gardenInterior??[]).flatMap(p=>{
  const s=read().garden.specimens.find(q=>q.id===p.id&&q.zone==='public')
  return s?[{...p,species:s.species,stage:growthStage(s,c.now()),owner:s.owner}]:[]
 })
 function gardenDonate(id:string,x:number,z:number,habitat:Habitat){
  if(!c.gardenOpen?.()||!gardenInteriorCanPlace(x,z,read().gardenInterior??[]))return false
  const player=c.player().position;if(Math.hypot(player.x-x,player.z-z)>2.1)return false
  const seed=gardenInventory().find(s=>s.id===id);if(!seed)return false
  const next=gardenAction(read().garden,read().board,gardenArgs(),{type:'plant',id,zone:'public',habitat,season:season(),weather:c.weather()},{existingConservatory:true,publicCapacity:16})
  return !!next&&save({...read(),garden:next,gardenInterior:[...(read().gardenInterior??[]),{id,x,z,source:seed.source}]})
 }
 function gardenWater(id:string){
  if(!c.gardenOpen?.())return false
  const q=(read().gardenInterior??[]).find(p=>p.id===id),p=c.player().position
  if(!q||Math.hypot(q.x-p.x,q.z-p.z)>2.1)return false
  const next=gardenAction(read().garden,read().board,gardenArgs(),{type:'water',id})
  return !!next&&save({...read(),garden:next})
 }
 function gardenWithdraw(id:string){
  if(!c.gardenOpen?.())return false
  const q=(read().gardenInterior??[]).find(p=>p.id===id),p=c.player().position
  if(!q||Math.hypot(q.x-p.x,q.z-p.z)>2.1)return false
  const next=withdrawExhibit(read().garden,gardenArgs(),id,q.source)
  return !!next&&save({...read(),garden:next,gardenInterior:read().gardenInterior!.filter(p=>p.id!==id)})
 }
 return {gardenInventory,gardenInteriorStock,gardenDonate,gardenWater,gardenWithdraw}
}
