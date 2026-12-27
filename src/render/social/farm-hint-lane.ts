type Hint={session:string,stamp:number,serial:number}
type Emit=(message:{role:number,session:string,stamp:number,serial:number})=>void
// Separate from the versioned pose format: legacy clients ignore this event.
// It has no mutation authority and may only trigger a throttled projection read.
export function farmHintLane(role:number,source?:()=>number|undefined){
 const hints=new Map<number,Hint>();let last:number|undefined,serial=0
 function receive(packet:{role:number,session?:string,stamp?:number,serial?:number},session?:string){
  const {stamp,serial:n}=packet,prior=hints.get(packet.role)
  if(!session||packet.session!==session||typeof n!=='number'||!Number.isSafeInteger(n)||n<=0||typeof stamp!=='number'||!Number.isSafeInteger(stamp)||stamp<0||stamp>0xffffffff||prior?.session===session&&n<=prior.serial)return
  hints.set(packet.role,{session,stamp,serial:n})
 }
 return {
  receive,forget:(role:number)=>hints.delete(role),clear:()=>hints.clear(),announce:()=>{last=undefined},
  send(session:string,emit:Emit){const stamp=source?.();if(stamp!==undefined&&stamp!==last){last=stamp;emit({role,session,stamp,serial:++serial})}},
  list(current:(i:number)=>{session:string}|undefined){return [...hints].flatMap(([role,hint])=>current(role)?.session===hint.session?[{role,stamp:hint.stamp}]:[])}
 }
}
