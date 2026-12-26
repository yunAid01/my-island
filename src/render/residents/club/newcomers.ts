import type * as T from 'three'
import {club,type ClubId,type NewcomerId} from '../../../world/residents/club/people.ts'
import {clubAt,clubStopAt} from '../../../world/residents/club/days.ts'
import {clubLines} from '../../../world/residents/club/talk.ts'
import {hillRunTalk} from '../../../world/residents/club/dkrc-talk.ts'
import {nearClubHome} from '../../../world/residents/club/homes.ts'
import type {FriendResident} from '../../../world/residents/roster/friend-residents.ts'
import type {Walk} from '../../autowalk.ts'
import {clockResident} from '../life/clock-resident.ts'
import {bigSister} from '../sister/sister.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import {pair} from '../couple/couple.ts'
import type {Understudies} from '../../../world/residents/couple/presence.ts'
import {clubModel} from './model.ts'
import {runningFlag} from './running-flag.ts'
import {hillHamletMode,hillResidentVisible} from '../../../world/residents/club/hill-hamlet.ts'

const played=(id:NewcomerId)=>id==='jiwon'?0:id==='yejin'?1:undefined
export type Enter=(host:ReturnType<typeof neighborModel>,person:FriendResident)=>void
function member(id:ClubId,scene:T.Object3D,reset:()=>void){
 const told:string[]=[]
 return clockResident(scene,reset,parent=>clubModel(parent,id),{
  name:club[id].name,sharedClock:!!hillHamletMode(),at:t=>clubAt(id,t),place:stop=>clubStopAt(id,stop).place,
  lines:(now,hour)=>now.groupRun==='pause'?hillRunTalk[id]:clubLines(id,now.speed?'move':clubStopAt(id,now.stop).scene,hour,told),
  act(rig,now,t,_,talking){if(!talking&&now.kind==='nap')rig.lounge(true,t);if(id==='beomjin')runningFlag(rig,t,!!now.groupRun)}
 })
}
// 진주, 범진, 태영 and 서연 live by the clock, and their doors stay open.
// 지원 and 예진 do so too, whenever they are not out playing themselves.
export function newcomers(scene:T.Object3D,reset:()=>void,enter:Enter){
 const all:Record<NewcomerId,ReturnType<typeof clockResident>>={jinju:bigSister(scene,reset),beomjin:member('beomjin',scene,reset),taeyoung:member('taeyoung',scene,reset),seoyeon:member('seoyeon',scene,reset),...pair(scene,reset)},each=Object.values(all)
 const ids=Object.keys(all) as NewcomerId[]
 let known:Understudies|undefined
 const futureOwner=(id:NewcomerId)=>!hillResidentVisible(id,hillHamletMode())
 const here=(id:NewcomerId)=>!futureOwner(id)&&(played(id)===undefined||!known||known.home(played(id)!))
 return {
  tick(p:T.Vector3,visible:boolean,t:number,away?:Understudies){
   known=away
   const met=ids.filter(id=>!futureOwner(id)).map(id=>all[id].tick(p,visible,t,played(id)===undefined?1:away?.size(played(id)!)??1)).filter(v=>v!==undefined).sort((a,b)=>a.far-b.far)[0]
   if(met||!visible)return met
   const home=nearClubHome(p.x,p.z)
   return home&&here(home.id)&&{label:club[home.id].name+'의 집 들어가기',run:()=>{reset();enter(all[home.id].model(),club[home.id])}}
  },
  open:()=>each.some(one=>one.open()),
  shot:()=>each.map(one=>one.shot()).find(Boolean),
  finder:(leave:()=>void,walkTo:Walk)=>ids.filter(here).map(id=>all[id].finder(leave,walkTo))
 }
}
