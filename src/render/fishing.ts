import * as T from 'three'
import {Cast,choose,fish,record} from '../world/fishing.ts'
import {tideLine,heave} from '../world/marina.ts'
import {harbor} from '../world/harbor.ts'
import type {Region} from '../world/terrain.ts'
import {angling} from './angling.ts'
import {journal} from './fish-journal.ts'

type Context={
 active:()=>number,players:readonly T.Group[],region:()=>Region,seed:()=>number,
 reset:()=>void,notice:(s:string)=>void,now:()=>number,focus:T.Vector3
}
const el=(id:string)=>document.getElementById(id)!
export function fishing(scene:T.Scene,ctx:Context){
 const rod=angling(scene),log=journal(ctx.active,ctx.reset)
 const button=el('fish'),menu=el('satchel'),hud=el('game')
 const player=()=>ctx.players[ctx.active()]!
 let cast:Cast|null=null,end=0,result:'caught'|'miss'='miss',color=0
 const busy=()=>!!cast||end>ctx.now()
 function cancel(){
  cast=null;end=0
  ctx.reset()
  hud.classList.remove('fishing')
  el('hookHint').hidden=true
  rod(player(),'idle',0,0,0)
 }
 function finish(hit:boolean){
  const now=ctx.now()
  cast=null;result=hit?'caught':'miss';end=now+(hit?2.2:1.1)
  if(!hit){el('hookHint').textContent='앗, 놓쳤어! 다시 도전해 봐.';return}
  const hour=(new Date().getUTCHours()+9)%24
  const f=choose(ctx.region(),hour,Math.random())!
  const cm=Math.round(f.size*(.65+.8*Math.random()))
  color=f.color
  const first=!log.book()[f.name]
  record(log.book(),f.name,cm)
  const saved=log.save()
  el('hookHint').textContent=(first?'첫 발견! ':'')+f.name+' · '+cm+'cm'+(saved?'':' · 저장 실패')
 }
 function press(){
  const now=ctx.now()
  if(log.open()||end>now)return
  if(cast){finish(cast.strike(now)==='caught');return}
  const id=ctx.region(),port=harbor(id,ctx.seed())
  if(!fish.some(f=>f.region===id)){ctx.notice('바다 낚시는 꾸익·용암·얼음·아마존·사막·다람쥐 섬에서 가능해!');return}
  const actor=player(),p=actor.position
  ctx.reset()
  if(Math.abs(p.x-port.x)>1.53||p.z<port.end-2.2||p.z>port.end){
   const other=ctx.players[1-ctx.active()]!.position
   p.set(port.x+(other.x>port.x?-.94:.94),port.y,port.end-1.34)
   ctx.focus.copy(p);ctx.focus.y+=1.2
   ctx.notice('부두에 도착했어! 낚싯대 던지기를 눌러 줘.')
   return
  }
  actor.rotation.y=0
  cast=new Cast(now,Math.random())
  hud.classList.add('fishing')
  el('hookHint').hidden=false
 }
 button.onclick=press
 menu.onclick=()=>{if(!busy())log.show()}
 function key(e:KeyboardEvent){
  if(log.open()){
   if(e.code==='KeyB'||e.code==='Escape'){e.preventDefault();log.close()}
   return true
  }
  if(e.code==='KeyF'||(busy()&&e.code==='Space')){
   e.preventDefault();if(!e.repeat)press()
   return true
  }
  if(busy()){
   if(e.code==='Escape')cancel()
   return true
  }
  if(e.code==='KeyB'){if(!e.repeat)log.show();return true}
  return false
 }
 function tick(t:number){
  if(end&&t>=end)cancel()
  if(cast?.phase(t)==='miss')finish(false)
  const actor=player(),p=actor.position
  const port=harbor(ctx.region(),ctx.seed())
  let label=Math.abs(p.x-port.x)<=1.53&&p.z>=port.end-2.2?'낚싯대 던지기':'낚시터로'
  if(busy()){
   const phase=cast?cast.phase(t):result
   const start=cast?(phase==='bite'?cast.bite:cast.start+(phase==='wait'?.7:0)):end-(result==='caught'?2.2:1.1)
   rod(actor,phase,t-start,tideLine+heave(p.x,p.z+3.45,t),color)
   if(cast){
    const hint=phase==='bite'?'지금! 당겨 줘!':'찌가 잠기면 당겨 줘'
    if(el('hookHint').textContent!==hint)el('hookHint').textContent=hint
   }
   label=phase==='bite'?'지금 당기기!':'당기기'
   button.classList.toggle('bite',phase==='bite')
  }else button.classList.remove('bite')
  button.hidden=!!end
  if(button.textContent!==label)button.textContent=label
 }
 return {tick,key,busy:()=>busy()||log.open()}
}
