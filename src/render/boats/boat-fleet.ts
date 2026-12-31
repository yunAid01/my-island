import * as T from 'three'
import {memberCount} from '../../world/homes/house-lots.ts'
import type {Pose} from '../../world/talk/pair.ts'
import type {Boating} from '../../world/boats/boating.ts'
import {hulls,toward,type Place} from '../../world/boats/hulls.ts'
import {berthOf,jetties} from '../../world/boats/moorings.ts'
import type {PersonalCraft} from '../../world/boats/personal-fleet.ts'
import type {Afloat} from '../../world/boats/sailing.ts'
import type {Passenger} from '../island-wide/passengers.ts'
import {jettyModel,mooringLines} from './jetty.ts'
import {seaWake} from './sea-wake.ts'
import {vessel,type Vessel} from './vessel.ts'

export type Crew={me:()=>number,names:readonly string[],friends:()=>readonly Pose[]}
type Own=Place&{id:PersonalCraft,speed:number,moored:boolean}
type Slot={boat?:Vessel,at?:Place,speed:number,seen:number,moored:boolean,lines?:T.Object3D,tied?:PersonalCraft}
const sight=85
// Every member's boat, wherever it is: tied up at home, left on some shore, or
// under way beneath a friend. Models and jetties are built as one comes near.
export function boatFleet(root:T.Group,crew:Crew){
 const slots:Slot[]=[],piers:(T.Object3D|undefined)[]=[],wake=seaWake(root),known=new Map<number,PersonalCraft>()
 const slot=(role:number)=>slots[role]??={speed:0,seen:-9,moored:false}
 function model(role:number,id:PersonalCraft){
  const s=slot(role)
  if(s.boat?.id!==id){s.boat?.root.removeFromParent();s.boat=vessel(root,id)}
  return s.boat!
 }
 function lines(role:number,id:PersonalCraft,show:boolean){
  const s=slot(role),j=jetties[role],b=show&&s.tied!==id?berthOf(role,id):undefined
  if(b&&j){s.lines?.removeFromParent();const {u,v}=toward(j,b.x,b.z);s.lines=mooringLines(j,u-hulls[id].half*.8,v,hulls[id].front+hulls[id].back);piers[role]?.add(s.lines);s.tied=id}
  if(s.lines)s.lines.visible=show
 }
 return {
  own:(role:number)=>slots[role]?.boat,
  sailing:(role:number)=>!!slots[role]?.boat&&slots[role]!.seen>-9,
  pet:(role:number,index:number)=>slots[role]?.boat?.pet(index),
  /** Other hulls on the water, for whoever steers. */
  afloat:(role:number):Afloat[]=>slots.flatMap((s,i)=>i!==role&&s.boat?.root.visible&&s.at?[{...s.at,...hulls[s.boat.id]}]:[]),
  /** A friend at the helm: the hull follows from where they sit. */
  ride(role:number,id:PersonalCraft,actor:Passenger,seconds:number,t:number){
   const s=slot(role),boat=model(role,id),p=actor.root.position,at=boat.under(p.x,p.z,actor.root.rotation.y),dt=t-s.seen
   if(s.at&&dt>0&&dt<.5)s.speed+=(Math.min(14,Math.hypot(at.x-s.at.x,at.z-s.at.z)/dt)-s.speed)*Math.min(1,dt*4)
   else if(dt)s.speed=0
   s.at=at;s.seen=t;s.moored=false;known.set(role,id);boat.root.visible=true;boat.place(at,s.speed,seconds,t);boat.sit(actor,t)
  },
  tick({role,own,x,z,seconds,t,must}:{role:number,own:Own|undefined,x:number,z:number,seconds:number,t:number,must:boolean}){
   const poses=crew.friends(),count=memberCount();let room=1
   const near=(p:{x:number,z:number})=>Math.hypot(p.x-x,p.z-z)<sight
   for(let i=0;i<count;i++){
    const j=jetties[i]
    if(j&&!piers[i]&&room&&near(j)){room--;piers[i]=jettyModel(j,crew.names[i]??'');root.add(piers[i]!)}
    if(piers[i])piers[i]!.visible=near(j!)
   }
   for(let i=0;i<Math.max(count,slots.length);i++){
    const s=slot(i),told:Boating|undefined=i===role?undefined:poses.find(p=>p.role===i)?.boat
    if(i!==role&&told?.on&&t-s.seen<1){if(s.boat)s.boat.root.visible=true;lines(i,s.boat?.id??'raft',false);continue}
    s.seen=-9
    if(told)known.set(i,told.id)
    const id=i===role?own?.id:told?.id??known.get(i)??'raft',spot=i===role?own:i<count&&id&&!told?.on?told?.at?{x:told.at[0],z:told.at[1],yaw:told.at[2]}:berthOf(i,id):undefined
    const show=!!id&&!!spot&&(i===role&&must||near(spot)),fresh=show&&s.boat?.id!==id
    if(fresh&&!room&&!must){if(s.boat)s.boat.root.visible=false;continue}
    if(fresh)room--
    s.at=spot;s.moored=i===role?!!own?.moored:!told?.at;s.speed=i===role?own?.speed??0:0
    if(show){const b=model(i,id!);b.root.visible=true;if(!(i===role&&must))b.place(spot!,s.speed,seconds,t)}
    else if(s.boat)s.boat.root.visible=false
    lines(i,id??'raft',show&&s.moored&&!!piers[i])
   }
   slots.forEach((s,i)=>{if(s.boat?.root.visible&&s.at){const h=hulls[s.boat.id];wake.leave(i,s.at.x,s.at.z,s.at.yaw,h.back,h.half,s.speed,t)}})
   wake.tick(t,seconds)
  }
 }
}
