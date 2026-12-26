import type {Chat} from '../world/chat.ts'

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
