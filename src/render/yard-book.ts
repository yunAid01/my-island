import {blocksYard,changeYard,checkPosition,starterYard,validYard,type Placement,type Yard} from '../world/yard.ts'
import type {Settlement} from '../world/settlement.ts'
import type {Profile} from './profile.ts'

// One writer per yard. Other devices only supply scenery, never rewards or costs.
export function yardBook(profile:Profile|null){
 const layouts=[starterYard(),starterYard()]
 if(profile?.state.yard)layouts[profile.state.role]=profile.state.yard
 function restore(raw:string|null){
  if(profile)return
  let pair
  try{pair=JSON.parse(raw??'null')?.localYards}catch{ /* use the starter kit */ }
  for(const owner of [0,1])layouts[owner]=validYard(pair?.[owner])?pair[owner]:starterYard()
 }
 const get=(owner:number)=>layouts[owner]!
 const encode=(home:Settlement)=>JSON.stringify({...home,localYards:layouts})
 function observe(peer:{role:number,yard?:Yard}){
  if(profile&&peer.role===1-profile.state.role&&validYard(peer.yard))layouts[peer.role]=peer.yard
 }
 function edit(owner:number,home:Settlement,i:number,dest:Placement|'bag',people:readonly {x:number,z:number}[]){
  if(profile&&(profile.state.role!==owner||profile.locked()))return '저장 상태를 확인한 뒤 다시 열어 줘.'
  const error=checkPosition(owner,dest,people)||changeYard(get(owner),home,i,dest)
  if(!error&&profile)profile.state.yard=get(owner)
  return error
 }
 const blocked=(x:number,z:number)=>blocksYard(get(0),0,x,z)||blocksYard(get(1),1,x,z)
 return {get,encode,restore,observe,edit,blocked}
}
export type YardBook=ReturnType<typeof yardBook>
