import type {Point} from '../life/resident-ground.ts'
import {wanderer} from '../life/wander.ts'
import type {ClubId} from './people.ts'

// The chairman runs from place to place; his deputy strolls, and lies down.
export type ClubScene='home'|'pond'|'sea'|'alley'|'street'
export type ClubStop=Point&{yaw:number,scene:ClubScene,place:string,act:'stretch'|'observe'|'nap'|'run'}
export const clubStops:Record<ClubId,readonly ClubStop[]>={
 beomjin:[{x:-21.2,z:46.8,yaw:.3,scene:'home',place:'DKRC 본부 앞',act:'stretch'},{x:15.4,z:80.4,yaw:.1,scene:'sea',place:'항구 바닷가',act:'observe'},
  {x:4.2,z:62.4,yaw:1.57,scene:'alley',place:'보따 마을 앞길',act:'run'},{x:16.6,z:7,yaw:1.9,scene:'pond',place:'광장 옆 연못가',act:'stretch'}],
 taeyoung:[{x:-30.5,z:46.9,yaw:0,scene:'home',place:'집 앞 잔디밭',act:'nap'},{x:-8.6,z:38.2,yaw:2.9,scene:'street',place:'큰길가 가게 앞',act:'observe'},
  {x:13.6,z:63,yaw:3.14,scene:'alley',place:'보따 마을 먹방 골목',act:'observe'},{x:9,z:80.6,yaw:-.2,scene:'sea',place:'항구 바닷가',act:'nap'}]
}
export const clubPace:Record<ClubId,number>={beomjin:2.9,taeyoung:1.35},clubStay=170
const days={beomjin:wanderer(clubStops.beomjin,clubStay,clubPace.beomjin),taeyoung:wanderer(clubStops.taeyoung,clubStay,clubPace.taeyoung)}
export function clubAt(id:ClubId,seconds:number){
 const {x,z,yaw,stop,rest}=days[id](seconds),act=clubStops[id][stop]!.act
 if(rest===undefined)return {x,z,yaw,stop,speed:1,kind:id==='beomjin'?'run' as const:'walk' as const}
 // Nobody holds a single pose for three minutes.
 return {x,z,yaw,stop,speed:0,kind:rest%26<15?act:rest%26<20?'stretch' as const:'observe' as const}
}
