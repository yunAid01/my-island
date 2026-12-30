import {islandNow} from '../island-time.ts'
import {islandStorage} from '../render/online/island-storage.ts'
import {memberFetch} from '../render/hud/session-over.ts'
import {emptyRounds,presentCommand,validRounds,type PresentCommand,type PresentReply} from '../world/presents/present-round.js'

const cache='kkuik.presents.v1'
// Without an account the count stays on this device, under the same rules.
function local(command:PresentCommand):PresentReply{
 let store=emptyRounds()
 try{const old=JSON.parse(islandStorage.getItem(cache)??'null');if(validRounds(old))store=old}catch{ /* start empty */ }
 const {write,result}=presentCommand(store,0,command,islandNow())
 if(write)islandStorage.setItem(cache,JSON.stringify(store))
 return result
}
export async function askPresents(token:string,command:PresentCommand):Promise<PresentReply>{
 if(!token)return local(command)
 const reply=await memberFetch(token,'/api/profile',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(11000),
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(command)})
 if(!reply.ok)throw Error('presents unavailable')
 const data=await reply.json() as PresentReply
 if(!Number.isSafeInteger(data?.paid)||data.paid<0||!Number.isFinite(data.left)||data.left<0)throw Error('presents unavailable')
 return data
}
