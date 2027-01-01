import * as T from 'three'
import type {Pose} from '../../world/talk/pair.ts'
import type {Floor} from '../../world/park/parade.ts'
import type {Spot} from '../../world/pet-home/spot.ts'
import {petPlace,type PetId,type PetState} from '../../world/pets/pet-looks.ts'
import {homePets,type TravelPetVisitor} from '../../world/pets/travel-pet-visitors.ts'
import {always} from '../../world/pet-home/stay.ts'
import {contactShade} from '../sky/daylight.ts'
import {seatRole} from '../online/island-storage.ts'
import {showPetCharm} from '../pets/pet-charm.ts'
import type {petTeams} from '../pets/pet-teams.ts'
import {companionModel,type CompanionModel} from '../travel/travel-pet-follow.ts'
import type {petFreedom} from './freedom.ts'

export type State=PetState&{daycare?:readonly PetId[],loose?:number,stay?:readonly string[]}
export type CastContext={world:string,live:{get:(role:number)=>Pose|null}|null,active:()=>0|1,companions:ReturnType<typeof petTeams>,freedom:ReturnType<typeof petFreedom>,packet:(seat:0|1)=>object}
type Loose={model:CompanionModel,look:unknown}
export const placeOf=(v:TravelPetVisitor)=>petPlace(v.role,v.id)
/** The models of the pets that run free, and whose they are. */
export function petCast(yard:T.Object3D,ctx:CastContext){
 const models=new Map<number,Loose>()
 const seatOf=(role:number)=>([0,1] as const).find(s=>seatRole(s)===role&&(!ctx.live||s===ctx.active()))
 /** Who is at the pet house now, or nothing when all are out with their owner. */
 function family(role:number){
  const seat=seatOf(role),state:State|null|undefined=seat===undefined?ctx.live?.get(role):{role,...ctx.packet(seat)},pets=state?homePets(state,ctx.world):[]
  return pets.length?{pets,since:state!.loose??always}:undefined
 }
 function model(v:TravelPetVisitor,slot:number){
  let m=models.get(slot)
  if(!m){
   const made=companionModel(yard as unknown as T.Scene,v.id);made.root.name='loose-pet-'+v.role+'-'+v.id;made.root.scale.setScalar(.85);made.root.visible=false
   contactShade(made.root,.78)();m={model:made,look:undefined};models.set(slot,m)
  }
  if(m.look!==v.look){m.model.dress(v.look);m.look=v.look}
  if(v.id!=='siru')showPetCharm(m.model.root,v.jewel)
  return m.model
 }
 /** Where a pet first shows: beside its owner if they were just walking together. */
 function appear(role:number,v:TravelPetVisitor,s:Spot,floor:Floor){
  const seat=seatOf(role),old=seat!==undefined&&v.id!=='siru'?ctx.companions.model(seat,v.id).root.position:undefined
  if(old&&Math.hypot(old.x-s.x,old.z-s.z)<16&&floor(old.x,old.z)!==null)return {x:old.x,z:old.z}
  return {x:s.x+Math.sin(s.angle)*2.6+(placeOf(v)-2)*.7,z:s.z+Math.cos(s.angle)*2.6}
 }
 return {models,family,model,appear}
}
