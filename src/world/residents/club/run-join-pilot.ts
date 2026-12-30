import {clubAt} from './days.ts'
import {runners} from './group-run.ts'
import {walkingGround} from '../../travel/journey.ts'
import {hillHamletMode} from './hill-hamlet.ts'
export type RunJoinFrame={seconds:number,x:number,z:number,home:boolean,solo:boolean,legacyOnline?:boolean,busy:boolean,emptyHand:boolean,movingAway?:boolean,visibleRunners?:readonly string[]}
// Four-role hamlet only (solo preview or legacy admission). Never moves the player, allocates a
// seat, changes the equipped tool, grants rewards, or persists participation.
function available({seconds,x,z,home,solo,legacyOnline,busy,emptyHand,movingAway,visibleRunners}:RunJoinFrame,joined:boolean){
 if(!home||!(solo||legacyOnline)||hillHamletMode()!==4||busy||!emptyHand||movingAway||!Number.isFinite(seconds)||!Number.isFinite(x)||!Number.isFinite(z))return false
 if(visibleRunners&&!runners.every(id=>visibleRunners.includes(id)))return false
 const team=runners.map(id=>clubAt(id,seconds))
 if(!team.every(p=>'groupRun' in p&&p.groupRun==='run'))return false
 const gap=Math.min(...team.map(p=>Math.hypot(x-p.x,z-p.z)))
 // Prompt near any runner, not only behind the last. A 1.15 m exclusion
 // preserves body clearance; hysteresis prevents flicker after joining.
 if(gap>(joined?10:7)||gap<1.15)return false
 const ground=walkingGround('home',0,x,z)
 return ground!==null&&Math.abs(ground-6.9)<.36
}
export function runJoinPilot(){
 let joined=false
 const update=(frame:RunJoinFrame)=>{if(joined&&!available(frame,true))joined=false;return joined}
 return {
  label(frame:RunJoinFrame){update(frame);return joined?'러닝 그만하기':available(frame,false)?'DKRC 러닝 합류하기':undefined},
  join(frame:RunJoinFrame){if(!joined&&available(frame,false))joined=true;return update(frame)},
  leave(){joined=false},update
 }
}
