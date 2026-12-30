// Offline conversion of nine individually confirmed saves, never a login reward.
import {validAvatar} from '../../../src/world/wardrobe/avatar.ts'
import {validHair} from '../../../src/world/wardrobe/hair.ts'
import {validProfile} from '../../../server/profile-state.js'
import {initialAccountProfile,splitAccountProfile} from '../../../server/account-profile-fields.js'
import {digest} from '../account-admission/legacy-cutover/partition.mjs'
import {encrypt,decrypt} from '../account-admission/legacy-cutover/transfer-contract.mjs'

const members=['jiwon','yejin','taeyoung','beomjin','seoyeon','hyoseon','hyerin','kyungmin','jinju']
const worlds={dkrc:[0,1,2,3,4],janghowon:[0,1,5,6],healing:[0,1,7,8],boksul:[0,1]}
const seatOf=[0,1,2,3,4,2,3,2,3]
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
function checkedCharacter(v){
 return v&&Object.keys(v).length===2&&(v.avatar===null||validAvatar(v.avatar))&&(v.hair===null||validHair(v.hair))
}
export function launchPlan(input){
 if(!Array.isArray(input)||input.length!==9||new Set(input.map(p=>p.id)).size!==9)throw Error('Nine unique accounts required')
 const people=members.map((member,i)=>{
  const r=input.find(p=>p.member===member),seat=seatOf[i],slot=seat%2
  if(!r||r.reviewed!==true||!uuid.test(r.id)||r.seat!==seat||!Number.isSafeInteger(r.revision)||r.revision<1||
    !checkedCharacter(r.character)||!validProfile(r.profile,slot)||seat!==0&&Object.hasOwn(r.profile,'boksul'))
   throw Error('Unverified launch source')
  const p=initialAccountProfile(slot)
  p.home.miles=2000
  for(const k of ['wardrobe','petOutfits','boksul'])if(Object.hasOwn(r.profile,k))p[k]=structuredClone(r.profile[k])
  if(Object.hasOwn(r.profile.home,'petRack'))p.home.petRack=structuredClone(r.profile.home.petRack)
  const split=splitAccountProfile(p,slot)
  if(!split)throw Error('Invalid launch profile')
  return {id:r.id,member,character:structuredClone(r.character),assets:split.assets}
 })
 const homes=Object.entries(worlds).flatMap(([world,ids])=>ids.map((index,seat)=>{
  const slot=seat%2
  return {world,seat,id:people[index].id,estate:splitAccountProfile(initialAccountProfile(slot),slot).estate}
 }))
 return {people,homes}
}
export function sealLaunch(input,target,key){
 launchPlan(input)
 if(!/^[0-9a-f]{64}$/.test(target))throw Error('Missing destination')
 return encrypt({version:1,source:digest(input),target,input},key)
}
export function recoverLaunch(envelope,target,key){
 const {input,source}=decrypt(envelope,key,target)
 if(source!==digest(input))throw Error('Invalid recovery source')
 launchPlan(input)
 return input
}
