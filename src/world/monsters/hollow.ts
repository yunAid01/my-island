import type {Region} from '../land/terrain.ts'
import {quick} from '../combat/beat.ts'

export const roster={
 lava:['숯불도깨비','용암날개','잿불 대장'],
 sky:['천둥뿔','구름가오리','번개 대장'],
 ice:['서리뿔','설원올빼미','빙하 대장'],
 amazon:['이끼정령','독가시날개','덩굴 대장'],
 deep:['복어깨비','해마날개','산호 대장'],
 desert:['모래뿔','유리날개','모래폭풍 대장'],
 moon:['월석수호자','유성나방','별무리 대장'],
 squirrel:['밤송이뿔','단풍날개','도토리 대장']
} as const
const endurance=[6,8,14],period=[2.05,1.83,1.61]
// The blow answers as fast as on the islands outside; the pause between blows keeps a duel as hard as it was.
export const contact=quick, recovery=.78, evade=.55
export type Blade='sword'|'spear'

// Session-local. Only the owner of the inventory may grant a clear reward.
export function hollowRules(id:Region,weapon:Blade){
 if(id==='home'||!Object.hasOwn(roster,id))throw new RangeError('원정 섬에서만 입장할 수 있어요.')
 if(weapon!=='sword'&&weapon!=='spear')throw new RangeError('검이나 창이 필요해요.')
 const names=roster[id],maxHp=6
 let time=0,began=0,hp=maxHp,index=0,foe=endurance[0]!
 let incoming=period[0]!,hit=Infinity,next=Infinity,power=2
 let slash=-Infinity,dash=-Infinity,hurt=-Infinity,knock=-Infinity,parry=-Infinity
 let result:'play'|'win'|'lose'='play'

 // Resolve the same ordered contacts on a 30 Hz phone and a 120 Hz monitor.
 // A killing strike wins a tie. The following foe cannot inherit a queued hit.
 function advance(to:number){
  if(!Number.isFinite(to)||to<time)return
  while(result==='play'){
   const at=Math.min(hit,incoming,next)
   if(at>to)break
   if(at===hit){
    hit=Infinity
    foe=Math.max(0,foe-power)
    if(!foe){
     knock=at
     incoming=Infinity
     if(index===2)result='win'
     else next=at+.79
    }
   }else if(at===incoming){
    incoming=at+period[index]!
    if(at-dash<=evade)parry=at
    else{
     hurt=at
     hp=Math.max(0,hp-(index===2?2:1))
     if(!hp){result='lose';slash=-Infinity}
    }
   }else{
    index++
    began=at
    next=Infinity
    foe=endurance[index]!
    incoming=at+period[index]!
    parry=knock=-Infinity
   }
  }
  time=to
 }
 function attack(){
  if(!foe||result!=='play'||time-slash<recovery||time-dash<.43)return false
  slash=time
  hit=time+contact
  power=time-parry<.9?3:2
  parry=-Infinity
  return true
 }
 function dodge(){
  if(!foe||result!=='play'||time-dash<.79)return false
  dash=time
  slash=-Infinity
  hit=Infinity
  return true
 }
 function status(){
  const until=incoming-time
  const tip=result==='win'?'던전 정복 성공!':result==='lose'?'다시 도전해 봐요!'
   :!foe?'다음 상대가 다가와요':time-parry<.9?'회피 성공! 지금 반격하면 피해 +1'
   :until<=evade?'지금 회피하세요!':until<.97?'공격 준비 중 · 붉은 원을 보세요'
   :index===2?'대장 공격은 체력 2칸 · 회피 후 반격!':weapon==='sword'?'검을 휘둘러 공격하세요':'창을 내질러 공격하세요'
  return {hp,maxHp,foe,maxFoe:endurance[index]!,wave:index+1,name:names[index]!,tip,result}
 }
 function sample(){
  return {time,until:incoming-time,waveAge:time-began,assault:time-slash,
   evasion:time-dash,hurt:time-hurt,knock:time-knock,counter:time-parry}
 }
 return {advance,attack,dodge,status,sample}
}
