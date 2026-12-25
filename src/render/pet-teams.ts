import {islandStorage} from './island-storage.ts'
import type * as T from 'three'
import {trail} from '../world/parade.ts'
import {caresFor,wornLook,visibleWear,validPetTrail,rosters,type PetId,type PetLook,type WornLook,type PetState} from '../world/pet-looks.ts'
import type {Profile} from './profile.ts'
import type {DragonMode,DragonAction} from './plaza-dragon.ts'
import {petModel} from './pet-model.ts'
import {showPetCharm} from './pet-charm.ts'
import {visibleCharms,type PetJewels} from '../world/pet-shop.ts'
import type {PetRack} from '../world/new-town-save.js'
import {petCloset} from './pet-closet.ts'

export function petTeams(scene:T.Scene,profile:Profile|null){
 const closets=[petCloset(0,profile),petCloset(1,profile)] as const
 function makeTeam(role:0|1){
  const models=new Map<PetId,ReturnType<typeof petModel>>()
  const shown:Partial<Record<PetId,WornLook>>={}
  const model=(id:PetId)=>models.get(id)!
  function apply(id:PetId,look:WornLook){
   if(shown[id]===look)return
   model(id).dress(look)
   shown[id]=look
  }
  for(const id of rosters[role]){
   models.set(id,petModel(scene,id))
   apply(id,closets[role].current(id))
  }
  return {model,apply}
 }
 const parties=[makeTeam(0),makeTeam(1)] as const
 let rack:()=>PetRack|undefined=()=>undefined
 function jewels(seat:0|1,look:PetJewels){for(const id of rosters[seat])showPetCharm(parties[seat].model(id).root,look[id])}
 function refreshJewels(seat:0|1){const r=rack(),value=visibleCharms(r,seat),wear=visibleWear(r,seat);jewels(seat,value);for(const id of rosters[seat]){parties[seat].apply(id,wornLook({role:seat,petOutfits:{[id]:closets[seat].current(id)},companionWear:wear},id));parties[seat].model(id).trail(r?.trail??-1)}return value}
 function bindRack(read:()=>PetRack|undefined){rack=read;if(profile)refreshJewels(profile.state.role as 0|1);else{refreshJewels(0);refreshJewels(1)}}
 const [yun,park]=parties
 const pets=[yun.model('plaza')]
 const dragons=[yun.model('dragon'),park.model('dragon')] as const
 // Park keeps the original preference key for existing devices.
 const keys=['kkuik.yongyong.motion.v1.yun','kkuik.yongyong.motion.v1'] as const
 for(const role of [0,1] as const)try{
  const dragon=dragons[role],local=islandStorage.getItem(keys[role])
  if('mode' in dragon&&(local==='fly'||local==='walk'))dragon.mode(local)
 }catch{ /* Continue with the default movement. */ }
 function dragonMode(role:0|1,next?:DragonMode){
  const dragon=dragons[role]
  if(!('mode' in dragon))return 'free'
  if(next)try{islandStorage.setItem(keys[role],next)}catch{ /* Applies to this session. */ }
  return dragon.mode(next)
 }
 const teams=[
  {follow:trail(-1,4),pets:[yun.model('boksul'),yun.model('tiger'),yun.model('curl'),dragons[0]]},
  {follow:trail(1,3),pets:[park.model('park'),dragons[1],park.model('wawa')]}
 ]
 function change(role:0|1,id:PetId,look:PetLook){
  if(!caresFor(role,id)||profile&&role!==profile.state.role)return
  const closet=closets[role]
  closet.choose(id,look)
  parties[role].apply(id,closet.current(id))
 }
 function observe(peer:PetState){
  const role=peer.role
  if(role===profile?.state.role||(role!==0&&role!==1))return
  for(const id of rosters[role])parties[role].apply(id,wornLook(peer,id))
  jewels(role,peer.companionJewels??{});for(const id of rosters[role])parties[role].model(id).trail(peer.companionTrail??-1)
 }
 function dragonCare(role:0|1,action:DragonAction){
  const dragon=dragons[role]
  if('react' in dragon)dragon.react(action)
 }
 return {pets,teams,bindRack,refreshJewels,model:(seat:0|1,id:PetId)=>parties[seat].model(id),dragonMode,dragonCare,change,observe,closets,packet:(role:0|1)=>{const companionJewels=refreshJewels(role);return {...closets[role].packet(),...(Object.keys(companionJewels).length?{companionJewels}:{}),companionWear:visibleWear(rack(),role),...(validPetTrail(rack()?.trail)?{companionTrail:rack()!.trail}:{})}}}
}
