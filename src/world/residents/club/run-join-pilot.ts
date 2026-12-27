import {clubAt} from './days.ts'
import {runners} from './group-run.ts'
import {groupRunGround} from './group-run-route.ts'
import {hillHamletMode} from './hill-hamlet.ts'
export type RunJoinFrame={seconds:number,x:number,z:number,home:boolean,solo:boolean,legacyOnline?:boolean,busy:boolean,emptyHand:boolean,movingAway?:boolean}
// Four-role hamlet only (solo preview or legacy admission). Never moves the player, allocates a
// seat, changes the equipped tool, grants rewards, or persists participation.
function available({seconds,x,z,home,solo,legacyOnline,busy,emptyHand,movingAway}:RunJoinFrame,joined:boolean){
 if(!home||!(solo||legacyOnline)||hillHamletMode()!==4||busy||!emptyHand||movingAway||!Number.isFinite(seconds)||!Number.isFinite(x)||!Number.isFinite(z))return false
 const team=runners.map(id=>clubAt(id,seconds))
 if(!team.every(p=>'groupRun' in p&&p.groupRun==='run'))return false
 const last=team.at(-1)!,gap=Math.hypot(x-last.x,z-last.z)
 if(gap>(joined?8:5.5)||team.some(p=>Math.hypot(x-p.x,z-p.z)<3.6))return false
 return groupRunGround(x,z)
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
