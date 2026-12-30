import {matches,type Trip,type Pose} from '../talk/pair.ts'

// An invitation covers one immutable itinerary and roster. A later arrival
// cannot join a vote, and a departure never silently drops a missing voter.
export function same(a:Trip,b?:Trip){
 return !!b&&matches(a,b)&&a.host===b.host&&a.members?.join()===b.members?.join()
}
export function copy(plan:Trip):Trip{
 return plan.members?{...plan,members:[...plan.members]}:{...plan}
}

export function voting(plan:Trip,all:Pose[],host:number,roster:number[],deadline:number,now:number){
 const sender=all.find(p=>p.role===host)
 return now<=deadline&&sender?.zone==='home'&&sender.trip?.stage==='offer'&&same(plan,sender.trip)
  &&roster.every(r=>all.some(p=>p.role===r&&p.zone==='home'&&!(same(plan,p.trip)&&p.trip?.stage==='decline')))
}
