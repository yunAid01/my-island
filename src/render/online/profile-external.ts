import type {Spot} from '../../world/talk/resume.ts'
import type {Settlement} from '../../world/land/settlement.ts'
export type HomeReceipt={profileRevision:number,home:Settlement}
type Stamp={revision:number,editing:number}
type Hooks={prepare:(spot:Spot)=>Promise<boolean>,start:()=>Stamp,commit:(before:Stamp,reply:HomeReceipt)=>boolean,conflict:()=>void,finish:()=>void}
// An external CAS may commit even if its response is lost. Lock the existing
// profile/reload path rather than credit optimistically or retry a stale save.
export function externalHome(h:Hooks){
 let busy=false
 return async (spot:Spot,action:()=>Promise<HomeReceipt|undefined>)=>{
  if(busy)return false
  busy=true
  try{
   if(!await h.prepare(spot))return false
   const before=h.start()
   try{
    const reply=await action()
    if(!reply)return false
    if(!h.commit(before,reply)){h.conflict();return false}
    return true
   }catch{h.conflict();return false}
   finally{h.finish()}
  }finally{busy=false}
 }
}
