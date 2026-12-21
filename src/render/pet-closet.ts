import {islandStorage} from './island-storage.ts'
import {isBoksulLook} from '../world/boksul.ts'
import {caresFor,isPetLook,outfitFor,validOutfits,type PetId,type PetLook,type PetOutfits} from '../world/pet-looks.ts'
import type {Profile} from './profile.ts'

type Store=Pick<Storage,'getItem'|'setItem'>
export function petCloset(role:0|1,profile:Profile|null,store?:Store){
 const key='kkuik.pets.v1.'+role
 let petOutfits:PetOutfits={}
 let temporary=false
 if(profile){
  if(profile.state.role===role){
   petOutfits={...profile.state.petOutfits}
   if(role===0)petOutfits.boksul=outfitFor(profile.state,'boksul')
  }
 }else try{
  const local=store??islandStorage
  const data=JSON.parse(local.getItem(key)??'null')
  if(validOutfits(data,role))petOutfits=data
  if(!role&&!petOutfits.boksul){
   const legacy=local.getItem('kkuik.boksul.v1.yun')
   if(isBoksulLook(legacy))petOutfits.boksul=legacy==='pajamas'?'base':'sheep'
  }
 }catch{ /* Stay playable even when storage is blocked. */ }

 const current=(id:PetId)=>outfitFor({role,petOutfits},id)
 // Older clients can still read the two original looks. Never send them
 // an unknown boksul value, which would invalidate the whole walking pose.
 function packet(){
  const look=current('boksul')
  const boksul=role===1?undefined:look==='base'?'pajamas' as const:look==='sheep'?'sheep' as const:undefined
  return {petOutfits,boksul}
 }
 function choose(id:PetId,next:PetLook){
  if(!caresFor(role,id)||!isPetLook(next)||profile&&profile.state.role!==role)return false
  petOutfits={...petOutfits,[id]:next}
  if(profile){
   profile.state.petOutfits=petOutfits
   const {boksul}=packet()
   if(boksul)profile.state.boksul=boksul
   else delete profile.state.boksul
   temporary=!profile.change()
  }else try{
   (store??islandStorage).setItem(key,JSON.stringify(petOutfits))
   temporary=false
  }catch{temporary=true}
  return !temporary
 }
 return {current,choose,packet,temporary:()=>temporary}
}
