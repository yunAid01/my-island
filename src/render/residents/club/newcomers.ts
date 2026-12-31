import type * as T from 'three'
import {club,type ClubId,type NewcomerId} from '../../../world/residents/club/people.ts'
import {prepareRoam} from '../../../world/residents/roam/day.ts'
import {wander,lookFor} from './wander.ts'
import {prepareGroupRun} from '../../../world/residents/club/group-run.ts'
import {clubAt,clubStopAt,prepareClub} from '../../../world/residents/club/days.ts'
import {clubLines} from '../../../world/residents/club/talk.ts'
import {hillRunTalk} from '../../../world/residents/club/dkrc-talk.ts'
import {clubChatter} from '../../../world/residents/club/chatter.ts';import {overhearClub} from './chatter-bubble.ts'
import {nearClubHome} from '../../../world/residents/club/homes.ts'
import type {FriendResident} from '../../../world/residents/roster/friend-residents.ts'
import type {Walk} from '../../hud/autowalk.ts'
import {travelDialogue} from '../../travel/travel-dialogue.ts'
import {clockResident} from '../life/clock-resident.ts'
import {bigSister} from '../sister/sister.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import {pair} from '../couple/couple.ts'
import type {Understudies} from '../../../world/residents/couple/presence.ts'
import {clubModel} from './model.ts'
import {runningFlag} from './running-flag.ts'
import {runningJacket} from './running-jacket.ts'
import {runningShades} from './wear.ts'
import {hillHamletMode,hillResidentVisible} from '../../../world/residents/club/hill-hamlet.ts'
import {worldResidentVisible,type WorldResidentRoster} from '../../../world/residents/club/world-roster.ts'

const played=(id:NewcomerId)=>id==='jiwon'?0:id==='yejin'?1:undefined
export type Enter=(host:ReturnType<typeof neighborModel>,person:FriendResident)=>void
// The crew also needs the course of its run on the hill.
function* prepareCrew(t:number,ahead=0){yield* prepareRoam(t,ahead);if(hillHamletMode()===4)yield* prepareGroupRun(510)}
function member(id:ClubId,scene:T.Object3D,reset:()=>void){
 const told:string[]=[]
 return clockResident(scene,reset,parent=>clubModel(parent,id),{
  id,name:club[id].name,sharedClock:!!hillHamletMode(),at:t=>wander(id,t)??clubAt(id,t),prepare:(t,ahead)=>hillHamletMode()?prepareCrew(t,ahead):prepareClub(id,t,ahead),place:stop=>clubStopAt(id,stop).place,
  lines:(now,hour)=>now.groupRun==='pause'?hillRunTalk[id]:clubLines(id,now.speed?'move':clubStopAt(id,now.stop).scene,hour,told),
  act(rig,now,t,_,talking){if(!talking&&now.kind==='nap')rig.lounge(true,t);const crew=now.groupRun==='run'||!!now.flag;runningJacket(rig,id,crew);if(id==='beomjin'){runningFlag(rig,t,crew,now.speed,now.yaw);runningShades(rig.head,crew)}}
 })
}
// 진주, 범진, 태영 and 서연 live by the clock, and their doors stay open.
// 지원 and 예진 do so too, whenever they are not out playing themselves.
export function newcomers(scene:T.Object3D,reset:()=>void,enter:Enter){
 const all:Record<NewcomerId,ReturnType<typeof clockResident>>={jinju:bigSister(scene,reset),beomjin:member('beomjin',scene,reset),taeyoung:member('taeyoung',scene,reset),seoyeon:member('seoyeon',scene,reset),...pair(scene,reset)},each=Object.values(all)
 const ids=Object.keys(all) as NewcomerId[],clubIds:ClubId[]=['beomjin','taeyoung','seoyeon']
 let known:Understudies|undefined,roster:WorldResidentRoster|undefined
 const ear=travelDialogue()
 const futureOwner=(id:NewcomerId)=>roster?!worldResidentVisible(id,roster):!hillResidentVisible(id,hillHamletMode())
 const here=(id:NewcomerId)=>!futureOwner(id)&&(!!roster||played(id)===undefined||!known||known.home(played(id)!))
 const seen=(id:string)=>!(id in all)||here(id as NewcomerId)
 lookFor(seen)
 return {
  here:seen,
  setWorldRoster(next:WorldResidentRoster){roster=next},
  samples:()=>ids.flatMap(id=>{const s=here(id)&&all[id].sample();return s&&!s.roaming?[{id,x:s.x,y:s.rig.root.position.y,z:s.z,stationary:s.speed<=.05&&s.kind!=='nap'&&!s.groupRun,running:s.groupRun==='run'}]:[]}),
  tick(p:T.Vector3,visible:boolean,t:number,away?:Understudies){
   known=away
   if(!visible&&ear.open())ear.close()
   const met=ids.map(id=>futureOwner(id)?all[id].tick(p,false,t,0):all[id].tick(p,visible,t,roster||played(id)===undefined?1:away?.avatarSize(played(id)!)??1)).filter(v=>v!==undefined).sort((a,b)=>a.far-b.far)[0]
   const present=visible&&!ear.open()&&!each.some(one=>one.open())?clubIds.flatMap(id=>{const s=here(id)&&all[id].sample();return s&&(!s.roaming||s.groupRun)?[{id,...s}]:[]}):[]
   const talk=clubChatter(t,present)
   for(const id of clubIds){const me=talk?.participants.find(q=>q.id===id),other=me&&(talk?.speaker.id===id?talk.participants.find(q=>q.id!==id):talk?.speaker);all[id].social(other?{x:other.x,z:other.z,speaking:talk!.speaker.id===id&&talk!.speaking}:undefined)}
   const speaker=talk&&present.find(q=>q.id===talk.speaker.id)
   overhearClub(speaker&&Math.hypot(p.x-speaker.x,p.z-speaker.z)<15?{head:speaker.rig.head,root:speaker.rig.root}:undefined)
   if(talk&&visible&&!ear.open()&&talk.participants.some(member=>Math.hypot(p.x-member.x,p.z-member.z)<4.6)){
    const members=talk.participants.map(member=>member.id)
    return {label:members.map(id=>club[id].name).join(' · ')+' 대화 살짝 엿듣기',run:()=>ear.start({names:members.map(id=>club[id].name),members:members.map((_,i)=>i),lines:talk.lines.map(([id,text])=>({who:members.indexOf(id),text})),reset})}
   }
   if(ear.open())return
   if(met||!visible)return met
   const home=nearClubHome(p.x,p.z)
   return home&&here(home.id)&&{label:club[home.id].name+'의 집 들어가기',run:()=>{reset();enter(all[home.id].model(),club[home.id])}}
  },
  open:()=>ear.open()||each.some(one=>one.open()),
  roots:()=>ids.filter(here).map(id=>all[id].model().root),
  shot:()=>each.map(one=>one.shot()).find(Boolean),
  finder:(leave:()=>void,walkTo:Walk)=>ids.filter(here).map(id=>all[id].finder(leave,walkTo))
 }
}
