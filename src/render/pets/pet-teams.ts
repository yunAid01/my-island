import {islandStorage} from '../online/island-storage.ts'
import type * as T from 'three'
import {trail} from '../../world/park/parade.ts'
import {caresFor,outfitFor,rosters,validSiruSet,type DressId,type PetId,type PetLook,type PetState,type WornLook} from '../../world/pets/pet-looks.ts'
import type {Profile} from '../online/profile.ts'
import type {DragonMode,DragonAction} from '../plaza/plaza-dragon.ts'
import {petModel} from './pet-model.ts'
import {showPetCharm} from './pet-charm.ts'
import {visibleCharms,type PetJewels} from '../../world/pets/pet-shop.ts'
import {petCloset} from './pet-closet.ts'
import {hangSiru,siruWorn} from '../vehicles/siru-rail.ts'
import type {PetRack} from '../../world/plaza/new-town-save.js'

export function petTeams(scene:T.Scene,profile:Profile|null,siru:()=>boolean=()=>false){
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
 // The pet shop's rack is saved with the homestead; the closets read it here.
 let shop:{rack:()=>PetRack|undefined,wear:(id:DressId,n?:number)=>boolean}|undefined
 const trails=[-1,-1]
 const charm=(role:0|1,on:PetJewels={})=>{for(const id of rosters[role])showPetCharm(parties[role].model(id).root,on[id])}
 function refresh(){
  const rack=shop?.rack(),own=siru()?rack?.wearing.siru:undefined
  hangSiru(validSiruSet(own)?own:undefined)
  for(const role of [0,1] as const){
   if(profile&&profile.state.role!==role)continue
   closets[role].lay(rack?.wearing??{},rack?.trail??-1);trails[role]=closets[role].trail();charm(role,visibleCharms(rack,role))
   for(const id of rosters[role])parties[role].apply(id,closets[role].current(id))
  }
 }
 function rail(next:NonNullable<typeof shop>){shop=next;refresh()}
 function wear(role:0|1,id:DressId,n?:number){
  if(!(id==='siru'?siru():caresFor(role,id))||profile&&role!==profile.state.role||!shop?.wear(id,n))return false
  refresh();return true
 }
 function change(role:0|1,id:PetId,look:PetLook){
  if(!caresFor(role,id)||profile&&role!==profile.state.role)return
  const closet=closets[role]
  closet.choose(id,look)
  if(shop?.rack()?.wearing[id]!==undefined)wear(role,id)
  parties[role].apply(id,closet.current(id))
 }
 function observe(peer:PetState){
  const role=peer.role
  if(role===profile?.state.role||(role!==0&&role!==1))return
  for(const id of rosters[role])parties[role].apply(id,outfitFor(peer,id))
  trails[role]=peer.companionTrail??-1;charm(role,peer.companionJewels)
 }
 function packet(role:0|1){
  const companionJewels=visibleCharms(shop?.rack(),role),own=shop?.rack()?.wearing.siru
  return {...closets[role].packet(),...(Object.keys(companionJewels).length?{companionJewels}:{}),...(siru()&&validSiruSet(own)?{siru:own}:{})}
 }
 function dragonCare(role:0|1,action:DragonAction){
  const dragon=dragons[role]
  if('react' in dragon)dragon.react(action)
 }
 return {pets,teams,model:(seat:0|1,id:PetId)=>parties[seat].model(id),friends:(role:0|1):readonly DressId[]=>siru()?[...rosters[role],'siru']:rosters[role],current:(role:0|1,id:DressId):WornLook=>id==='siru'?siruWorn():closets[role].current(id),dragonMode,dragonCare,change,rail,wear,refresh,rack:()=>shop?.rack(),trail:(role:0|1)=>trails[role]!,observe,closets,packet}
}
