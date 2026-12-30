import type * as T from 'three'
import {islandNow} from '../../island-time.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {validLoose} from '../../world/pet-home/loose.ts'
import {rosters} from '../../world/pets/pet-looks.ts'
import {islandStorage} from '../online/island-storage.ts'
import type {petTeams} from '../pets/pet-teams.ts'

type Seat=0|1
const key=(seat:Seat)=>'kkuik.petlife.v1.'+seat
// Whose pets run free at home. Kept on this device, as the kindergarten list is.
export function petFreedom(teams:ReturnType<typeof petTeams>,online:boolean,local:Seat){
 const mine=(seat:Seat)=>!online||seat===local,free:(number|undefined)[]=[undefined,undefined],out=new Set<T.Object3D>()
 for(const seat of [0,1] as const)if(mine(seat))try{
  const v=Number(islandStorage.getItem(key(seat)))
  if(validLoose(v))free[seat]=v
 }catch{ /* Storage is optional. */ }
 function refresh(){
  for(const seat of [0,1] as const)for(const id of rosters[seat]){
   const root=teams.model(seat,id).root
   if(id==='plaza'||free[seat]===undefined&&!out.has(root))continue
   if(free[seat]===undefined)out.delete(root);else out.add(root)
   root.visible=free[seat]===undefined
  }
 }
 refresh()
 return {
  since:(seat:Seat)=>free[seat],
  holds:(root:T.Object3D)=>out.has(root),
  toggle(seat:Seat){
   if(!mine(seat))return
   free[seat]=free[seat]===undefined?Math.floor(islandNow()/1000):undefined
   try{islandStorage.setItem(key(seat),String(free[seat]??''))}catch{ /* Current visit only. */ }
   refresh()
  },
  observe(peer?:Pose|null){const seat=local?0:1;if(!online||free[seat]===peer?.loose)return;free[seat]=peer?.loose;refresh()},
  packet:(seat:Seat):{loose?:number}=>mine(seat)&&free[seat]!==undefined?{loose:free[seat]}:{},
  // Something else may show a pet again, such as a finished journey.
  hide(){for(const root of out)root.visible=false}
 }
}
