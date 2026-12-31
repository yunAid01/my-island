import {validEnrollment} from '../../world/accounts/enrollment.ts'
import {caresFor,type PetId} from '../../world/pets/pet-looks.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'

type Seat=0|1
const key=(seat:Seat)=>'kkuik.daycare.v1.'+seat
const empty:readonly PetId[]=Object.freeze([])
const here=(seat:Seat,ids:readonly PetId[]):readonly PetId[]=>Object.freeze(ids.filter(id=>caresFor(seat,id)))
export function enrollment(online:boolean,local:Seat){
 const remote=local?0:1
 const writable=(seat:Seat)=>!online||seat===local
 function load(seat:Seat):readonly PetId[]{
  if(writable(seat))try{
   const value:unknown=JSON.parse(islandStorage.getItem(key(seat))??'null')
   if(validEnrollment(value,seat))return here(seat,value)
  }catch{ /* Storage is optional. */ }
  return empty
 }
 const teams=[load(0),load(1)] as [readonly PetId[],readonly PetId[]]
 function toggle(seat:Seat,id:PetId){
  if(!writable(seat)||!caresFor(seat,id))return false
  const current=teams[seat],dropOff=!current.includes(id)
  const next=dropOff?[...current,id]:current.filter(p=>p!==id)
  teams[seat]=Object.freeze(next)
  try{islandStorage.setItem(key(seat),JSON.stringify(next))}catch{ /* Current visit only. */ }
  return dropOff
 }
 function observe(peer?:Pose|null){
  if(!online||peer&&peer.role!==seatRole(remote))return
  const sent=peer?.daycare
  if(!sent?.length){teams[remote]=empty;return}
  if(!validEnrollment(sent,remote))return
  const next=here(remote,sent)
  const current=teams[remote]
  if(current.length!==next.length||next.some((id,i)=>id!==current[i]))teams[remote]=next
 }
 function packet(seat:Seat):{daycare?:PetId[]}{
  return writable(seat)&&teams[seat].length?{daycare:[...teams[seat]]}:{}
 }
 return {list:(seat:Seat)=>teams[seat],toggle,observe,packet}
}
