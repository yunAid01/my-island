import type {Chat} from '../../world/talk/chat.ts'

export type Pending={message:Chat,start:number,attempts:number,waiting:Map<number,string>}
// Say a chat again, a little later each time, to whoever has not confirmed it.
export function retryChats(retries:Map<string,Pending>,now:number,canChat:()=>boolean,session:(role:number)=>string|undefined,transmit:(message:Chat,to:string)=>void){
 for(const [id,entry] of retries){
  const age=now-entry.start
  if(age>60000){retries.delete(id);continue}
  if(age>=6000||entry.attempts>=3||age<900*2**entry.attempts||!canChat())continue
  entry.attempts++
  for(const [r,target] of entry.waiting)if(target&&session(r)===target)transmit(entry.message,target)
 }
}

// Acknowledge only the targeted session; legacy untargeted receipts still work.
export function acknowledgeChat(retries:Map<string,Pending>,packet:{id:string,role:number,to?:string},session:string,receipt:(id:string)=>void){
 const entry=retries.get(packet.id)
 if(!entry){if(packet.to===undefined)receipt(packet.id);return}
 const target=entry.waiting.get(packet.role)
 if(target===undefined||target!==session)return
 entry.waiting.delete(packet.role)
 if(!entry.waiting.size){retries.delete(packet.id);receipt(packet.id)}
}
