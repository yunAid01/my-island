import {islandStorage} from './island-storage.ts'
import type * as T from 'three'
import {trail} from '../world/parade.ts'
import {caresFor,outfitFor,rosters,type PetId,type PetLook,type PetState} from '../world/pet-looks.ts'
import type {Profile} from './profile.ts'
import type {DragonMode,DragonAction} from './plaza-dragon.ts'
import {petModel} from './pet-model.ts'
import {petCloset} from './pet-closet.ts'

export function petTeams(scene:T.Scene,profile:Profile|null){
 const closets=[petCloset(0,profile),petCloset(1,profile)] as const
 const models=new Map<PetId,ReturnType<typeof petModel>>()
 const shown:Partial<Record<PetId,PetLook>>={}
 function apply(id:PetId,look:PetLook){
  if(shown[id]===look)return
  models.get(id)!.dress(look)
  shown[id]=look
 }
 for(const role of [0,1] as const)for(const id of rosters[role]){
  models.set(id,petModel(scene,id))
  apply(id,closets[role].current(id))
 }
 const model=(id:PetId)=>models.get(id)!
 const pets=[model('plaza')]
 const dragon=model('dragon')
 const key='kkuik.yongyong.motion.v1'
 // Movement is a local display preference. No outfit or save schema changes.
 if('mode' in dragon)try{
  const local=islandStorage.getItem(key)
  if(local==='fly'||local==='walk')dragon.mode(local)
 }catch{ /* Continue with the default movement. */ }
 function dragonMode(next?:DragonMode){
  if(!('mode' in dragon))return 'free'
  if(next)try{islandStorage.setItem(key,next)}catch{ /* Applies to this session. */ }
  return dragon.mode(next)
 }
 const teams=[
  {follow:trail(-1,3),pets:[model('boksul'),model('tiger'),model('curl')]},
  {follow:trail(1,3),pets:[model('park'),dragon,model('wawa')]}
 ]
 function change(role:0|1,id:PetId,look:PetLook){
  if(!caresFor(role,id)||profile&&role!==profile.state.role)return
  const closet=closets[role]
  closet.choose(id,look)
  apply(id,closet.current(id))
 }
 function observe(peer:PetState){
  if(peer.role===profile?.state.role)return
  for(const id of rosters[peer.role]!)apply(id,outfitFor(peer,id))
 }
 function dragonCare(action:DragonAction){
  if('react' in dragon)dragon.react(action)
 }
 return {pets,teams,dragonMode,dragonCare,change,observe,closets,packet:(role:0|1)=>closets[role].packet()}
}
