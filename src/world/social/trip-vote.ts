import {matches,type Trip,type Pose} from '../talk/pair.ts'

/** How long a friend may fall silent (a frozen page, a lost packet) before the group goes on without them. */
export const silence=15000
/** Time to answer, and to walk to the pier: the far homes are 50 seconds away, trains and slow phones come on top. */
export const answerTime=30000,walkTime=240000

// An invitation covers one itinerary by one host. Nobody can join it later. Its
// host may let go of friends who said no or fell behind, never add anyone.
export function same(a:Trip,b?:Trip){
 return !!b&&matches(a,b)&&a.host===b.host
}
export function copy(plan:Trip):Trip{
 return plan.members?{...plan,members:[...plan.members]}:{...plan}
}
export const without=(plan:Trip,role:number):Trip=>plan.members?{...plan,members:plan.members.filter(r=>r!==role)}:{...plan}

export function voting(plan:Trip,all:Pose[],host:number,deadline:number,now:number){
 const sender=all.find(p=>p.role===host)
 return now<=deadline&&sender?.zone==='home'&&sender.trip?.stage==='offer'&&same(plan,sender.trip)
}

/** Remembers each friend for a while after their last word. */
export function lastSeen(){
 const seen=new Map<number,{pose:Pose,at:number}>()
 return {
  clear:()=>seen.clear(),
  hear(all:readonly Pose[],now:number){for(const pose of all)seen.set(pose.role,{pose,at:now})},
  get(role:number,now:number){const s=seen.get(role);return s&&now-s.at<=silence?s.pose:undefined}
 }
}

export type Standing='gone'|'no'|'changed'|'waiting'|'yes'|'ready'
/** Where a friend stands in the trip `plan`, as seen by its host. */
export function standing(plan:Trip,p:Pose|undefined,region:string):Standing{
 const trip=p?.trip,aligned=same(plan,trip)
 if(!p||p.zone!=='home'&&!(aligned&&trip?.stage==='sail'&&(p.zone==='travel'||p.zone===region&&p.seed===plan.variant)))return 'gone'
 if(!aligned||!trip)return plan.stage==='offer'?'waiting':'changed'
 return trip.stage==='decline'?'no':trip.stage==='ready'||trip.stage==='sail'?'ready':'yes'
}

/** The first open invitation meant for this seat, and who else was asked. */
export function invited(all:readonly Pose[],role:number|undefined,seen:ReadonlySet<string>,fixedSeed?:number){
 for(const sender of [...all].sort((a,b)=>a.role-b.role)){
  const trip=sender.trip
  if(sender.zone!=='home'||trip?.stage!=='offer'||seen.has(trip.id)||fixedSeed!==undefined&&trip.variant!==fixedSeed)continue
  if(trip.members){
   if(role===undefined||!trip.members.includes(role)||trip.host!==sender.role)continue
   return {trip,host:sender.role,roster:trip.members.filter(r=>r!==role)}
  }
  // Old pair clients do not include a roster. Their invitation is ambiguous
  // when more than one peer is present.
  if(all.length===1)return {trip,host:sender.role,roster:[sender.role]}
 }
 return undefined
}
