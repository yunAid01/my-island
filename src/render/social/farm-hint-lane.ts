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
type Slots=(i:number)=>{session:string}|undefined
/**
 * Two short notices to the whole world: `farm-visible` for somebody's own beds,
 * `beds` for the newest revision of the shared ones. The second used to travel in
 * the housemate's scenery only, so everybody else, and the housemate too once that
 * long letter was refused, saw a change up to fifteen seconds late.
 */
export function farmLanes(role:number,own?:()=>number|undefined){
 let shared:number|undefined
 const lanes=[['farm-visible',farmHintLane(role,own)],['beds',farmHintLane(role,()=>shared)]] as const,each=(run:(lane:ReturnType<typeof farmHintLane>)=>void)=>{for(const [,lane] of lanes)run(lane)}
 return {
  receive(event:unknown,packet:Parameters<ReturnType<typeof farmHintLane>['receive']>[0],session?:string){
   const lane=lanes.find(([name])=>name===event)
   lane?.[1].receive(packet,session)
   return !!lane
  },
  hold(revision?:number){shared=revision},
  forget:(who:number)=>each(l=>l.forget(who)),clear:()=>each(l=>l.clear()),announce:()=>each(l=>l.announce()),
  send(session:string,emit:(event:string,payload:object)=>void){for(const [name,lane] of lanes)lane.send(session,payload=>emit(name,payload))},
  list:(current:Slots)=>lanes[0][1].list(current),
  /** The newest shared revision anybody here knows of. */
  beds:(current:Slots)=>Math.max(0,...lanes[1][1].list(current).map(h=>h.stamp))
 }
}
