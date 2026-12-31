import type {Point} from '../life/resident-ground.ts'
import {wanderer} from '../life/wander.ts'
import type {ClubId} from './people.ts'
import {hillHamletMode} from './hill-hamlet.ts'
import {hillClubStops} from './hill-days.ts'
import {clubGroupRun,normalClubClock,prepareGroupRun} from './group-run.ts'

// The chairman runs from place to place; his deputy strolls, and lies down.
export type ClubScene='home'|'pond'|'sea'|'alley'|'street'
export type ClubStop=Point&{yaw:number,scene:ClubScene,place:string,act:'stretch'|'observe'|'nap'|'run'}
export const clubStops:Record<ClubId,readonly ClubStop[]>={
 beomjin:[{x:17.4,z:58.8,yaw:.3,scene:'home',place:'DKRC 본부 앞',act:'stretch'},{x:15.6,z:92.6,yaw:.1,scene:'sea',place:'리스항구 바닷가',act:'observe'},
  {x:44.6,z:86.5,yaw:3.14,scene:'alley',place:'보따 마을 앞길',act:'run'},{x:16.6,z:7,yaw:1.9,scene:'pond',place:'광장 옆 연못가',act:'stretch'},{x:11.7,z:63.8,yaw:1.05,scene:'alley',place:'DKRC 친구들 산책 쉼터',act:'observe'}],
 taeyoung:[{x:11.3,z:58.8,yaw:0,scene:'home',place:'집 앞 잔디밭',act:'nap'},{x:-8.6,z:38.2,yaw:2.9,scene:'street',place:'큰길가 가게 앞',act:'observe'},
  {x:60.2,z:86.5,yaw:3.14,scene:'alley',place:'보따 마을 먹방 골목',act:'observe'},{x:7,z:90.8,yaw:-.2,scene:'sea',place:'리스항구 바닷가',act:'nap'},{x:14.7,z:63.8,yaw:-1.05,scene:'alley',place:'DKRC 친구들 산책 쉼터',act:'observe'}],
 seoyeon:[{x:5.2,z:58.8,yaw:.2,scene:'home',place:'하트 창문 집 앞',act:'stretch'},{x:18.6,z:9.6,yaw:-1.9,scene:'pond',place:'광장 옆 연못가',act:'observe'},
  {x:-1.8,z:38.4,yaw:2.9,scene:'street',place:'큰길가 가게 앞',act:'observe'},{x:20.4,z:91.1,yaw:.1,scene:'sea',place:'리스항구 바닷가',act:'stretch'},{x:13.2,z:66.4,yaw:Math.PI,scene:'alley',place:'DKRC 친구들 산책 쉼터',act:'observe'}]
}
export const clubPace:Record<ClubId,number>={beomjin:2.9,taeyoung:1.35,seoyeon:2.4},clubStay=170
const days={beomjin:wanderer(clubStops.beomjin,clubStay,clubPace.beomjin),taeyoung:wanderer(clubStops.taeyoung,clubStay,clubPace.taeyoung),seoyeon:wanderer(clubStops.seoyeon,clubStay,clubPace.seoyeon)}
const hillDays={beomjin:wanderer(hillClubStops.beomjin,clubStay,clubPace.beomjin),taeyoung:wanderer(hillClubStops.taeyoung,clubStay,clubPace.taeyoung),seoyeon:wanderer(hillClubStops.seoyeon,clubStay,clubPace.seoyeon)}
export const clubStopAt=(id:ClubId,stop:number)=>(hillHamletMode()?hillClubStops:clubStops)[id][stop]!
export function clubAt(id:ClubId,seconds:number){
 const mode=hillHamletMode(),routine=mode===4?clubGroupRun(id,seconds,clubStay*hillClubStops[id].length):undefined
 if(routine)return routine
 const clock=mode===4?normalClubClock(seconds,clubStay*hillClubStops[id].length):seconds
 const {x,z,yaw,stop,speed,rest}=(mode?hillDays:days)[id](clock),act=clubStopAt(id,stop).act
 if(rest===undefined)return {x,z,yaw,stop,speed,kind:id==='taeyoung'?'walk' as const:'run' as const}
 // Nobody holds a single pose for three minutes.
 return {x,z,yaw,stop,speed:0,kind:rest%26<15?(act==='run'?'stretch':act):rest%26<20?'stretch' as const:'observe' as const}
}
export function* prepareClub(id:ClubId,seconds:number,ahead=0){
 const mode=hillHamletMode(),period=clubStay*hillClubStops[id].length
 if(mode===4)yield* prepareGroupRun(period)
 yield* (mode?hillDays:days)[id].prepare(mode===4?normalClubClock(seconds,period):seconds,ahead)
}
