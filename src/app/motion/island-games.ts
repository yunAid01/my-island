import { gameSample } from './game-sample.ts'
import { gameButtons,snatchLabel } from './game-buttons.ts'
import { hideSeekPanel } from '../../render/social/hide-seek.ts'
import { concealed } from '../../world/social/hide-seek.ts'
import type { Pose } from '../../world/talk/pair.ts'
import type { Game } from '../../world/social/game-pose.ts'
import { caughtPet,scoopPet,dashStarted,tagCarrier,dashClaimKey,ownerOf,petAt,type Follower,type Player } from '../../world/social/pet-dash.ts'
import { petNames,petStride } from '../../world/pets/pet-looks.ts'
import { worldNames } from '../../render/online/island-storage.ts'
import { drawDash,drawBait } from '../../render/social/pet-dash.ts'
import { activeLure,bait,lureAssignments,trainPoint } from '../../world/social/pet-lure.ts'
import type { friend } from '../../render/people/friends.ts'
import type { petTeams } from '../../render/pets/pet-teams.ts'
import type { yardVisitors } from '../../render/homes/yard-visitors.ts'
import type { playMenu } from '../../render/hud/play-menu.ts'
import type { additionalCompanions } from './additional-companions.ts'

type Context={
 actors:readonly ReturnType<typeof friend>[],active:()=>number,notice:(s:string)=>void,
 get?:(i:number)=>Pose|null,riding:(i:0|1)=>boolean,tool:(i:0|1)=>Pose["tool"],busy:(i:0|1)=>boolean,stow?:()=>void,fun:ReturnType<typeof playMenu>,
 companions:ReturnType<typeof petTeams>,extraFollowers:ReturnType<typeof additionalCompanions>,school:ReturnType<typeof yardVisitors>
}
export function islandGames(ctx:Context){
 const {actors,active,notice}=ctx,local:(Game|undefined)[]=[]
 const panel=hideSeekPanel(!!ctx.get,local,notice)
 const hidden=new Set<number>(),tagged=new Set<string>()
 const {button,scoop,lure,key}=gameButtons()
 const follows=new Map<number,{x:number,y:number,z:number}>()
 scoop.textContent=snatchLabel('뜰채로 뺏기')
 const people:Player[]=[],pets:Follower[]=[]
 let now=0,home=false,nextSample=0
 const {pet,sample,observeTags,winner}=gameSample(ctx,local,people,pets,tagged,()=>now)
 function choice(){
  const me=people.find(p=>p.role===active())
  if(!me||!home)return
  const tag=tagCarrier(me,people,now)
  if(tag&&!tagged.has(dashClaimKey(tag.slot,tag.carrier,tag.claim)))return {label:snatchLabel(petNames[petAt(tag.slot)!]+' 되찾기!'),game:tag}
  // Only the owner's tag ends a carry. A tool in hand is put away on the press; the net has its own button.
  if(me.game?.kind==='dash')return
  const game=caughtPet(ctx.stow&&me.tool!=='net'?{...me,tool:undefined}:me,people,pets,now)
  if(game)return {label:snatchLabel(petNames[petAt(game.slot)!]+' 뺏기'),game}
 }
 button.onclick=()=>{
  if(!home||!ctx.fun.canSwing())return
  sample();observeTags()
  const pick=choice()
  if(!pick)return
  if(pick.game.kind==='dash'&&people.find(p=>p.role===active())?.tool)ctx.stow?.()
  local[active()]=pick.game;nextSample=0;sample();observeTags()
  notice(pick.game.kind==='dash'?'잡아 봐! '+worldNames[ownerOf(pick.game.slot)]+'가 가까이 와 잡으면 돌아가요.':'잡았어요! 다시 주인 곁으로!')
 }
 scoop.onclick=()=>{
  if(!home||!ctx.stow||!ctx.fun.canSwing())return
  sample();observeTags()
  const me=people.find(p=>p.role===active()), plan=me&&scoopPet(me,people,pets,now)
  if(!plan)return
  ctx.stow();sample()
  const stowed=people.find(p=>p.role===active()), verified=stowed&&caughtPet(stowed,people,pets,now)
  if(!verified||verified.slot!==plan.slot)return
  local[active()]=plan;nextSample=0;sample();observeTags()
 }
 lure.onclick=()=>{
  if(!home||!ctx.fun.canSwing())return
  sample();const me=people.find(p=>p.role===active())
  if(!me)return
  if(me.game?.kind==='lure'){local[active()]=undefined;nextSample=0;return}
  const game=bait(me,now)
  if(game){local[active()]=game;nextSample=0}
 }
 function tick(time:number,onHome:boolean){
  now=Math.floor(time);home=onHome
  if(!home){panel.reset();hidden.clear();tagged.clear();local.length=0;button.hidden=scoop.hidden=lure.hidden=true;follows.clear();nextSample=0;return}
  if(now<nextSample&&now>nextSample-100)return
  nextSample=now+80
  sample();observeTags()
  const me=people.find(p=>p.role===active())
  hidden.clear()
  if(me){
   panel.tick(me,people,now)
   for(const p of people)if(concealed(p,me,people,now))hidden.add(p.role)
  }else panel.reset()
  for(const [seat,g] of local.entries()){
   const p=people.find(p=>p.role===seat)
   if(!g)continue
   if(!p){local[seat]=undefined;continue}
   if(g.kind==='dash'&&(winner(g.slot)!==p||!pet(g.slot))){
    local[p.role]=undefined
    if(p.role===active())notice('펫이 주인에게 돌아갔어요!')
   }else if(g.kind==='recall'&&g.until<=now||g.kind==='lure'&&!activeLure(p,now))local[p.role]=undefined
  }
  const pick=choice()
  button.hidden=!pick||!ctx.fun.canSwing()
  scoop.hidden=!me||!ctx.stow||!ctx.fun.canSwing()||!scoopPet(me,people,pets,now)
  lure.hidden=!me||!ctx.fun.canSwing()||!(activeLure(me,now)||bait(me,now))
  if(me)lure.textContent=activeLure(me,now)?'간식 접기':'간식으로 복슬이 유혹'
  if(pick&&button.textContent!==pick.label)button.textContent=pick.label
 }
 // Native follower roots are reused; cache only the temporary path position.
 function follow(floor:(x:number,z:number)=>number|null,dt:number,t:number){
  if(!home)return
  const assigned=new Map(lureAssignments(people,pets,now).map(a=>[a.slot,a]))
  for(const {slot} of pets){
   const root=pet(slot),a=assigned.get(slot),p=a&&people.find(p=>p.role===a.role)
   if(!root){follows.delete(slot);continue}
   const native=root.position.clone(),prev=follows.get(slot)
   if(!p&&!prev)continue
   if(winner(slot)){follows.delete(slot);continue}
   const target=p&&a?trainPoint(p,a.index):native,from=prev??native
   const dx=target.x-from.x,dz=target.z-from.z,d=Math.hypot(dx,dz)
   const step=Math.min(1,Math.min(.05,Math.max(0,dt))*5/Math.max(.001,d))
   const x=from.x+dx*step,z=from.z+dz*step,y=floor(x,z)
   if(y===null||Math.abs(y-from.y)>1.2||Math.hypot(from.x-native.x,from.z-native.z)>12){follows.delete(slot);continue}
   if(!p&&d<.08){follows.delete(slot);continue}
   root.position.set(x,y,z)
   if(d>.04)root.rotation.y=Math.atan2(dx,dz)
   const id=petAt(slot),owner=ownerOf(slot),distance=Math.hypot(x-from.x,z-from.z)
   if(id==='siru'||(owner>>1)!==(active()>>1))ctx.extraFollowers.animate(slot,t,distance,Math.max(.001,dt))
   else if(id)ctx.companions.model(owner%2 as 0|1,id).move(t,distance,Math.max(.001,dt))
   follows.set(slot,{x,y,z})
  }
  for(const slot of follows.keys())if(!pets.some(p=>p.slot===slot))follows.delete(slot)
 }
 function draw(frame:()=>void){
  if(!home)return frame()
  let render=frame
  for(const p of people){
   const g=p.game
   if(activeLure(p,now)){
    const actor=actors[p.role],next=render
    if(actor?.root.visible)render=()=>drawBait(actor,now/1000,next)
   }
   if(g?.kind!=='dash'||winner(g.slot)!==p)continue
   const root=pet(g.slot),actor=actors[p.role],next=render
   if(root&&actor?.root.visible)render=()=>drawDash(actor,root,now/1000,next,g.scoop?Math.max(0,Math.min(1,(now-dashStarted(g))/450)):1)
  }
  if(!hidden.size)return render()
  const restore=[]
  for(const role of hidden){
   const actor=actors[role]?.root
   if(actor?.visible)restore.push(actor)
   for(let slot=role*petStride;slot<(role+1)*petStride;slot++){
    const root=pet(slot)
    if(root)restore.push(root)
   }
  }
  for(const o of restore)o.visible=false
  try{render()}finally{for(const o of restore)o.visible=true}
 }
 return {tick,follow,key,packet:()=>local[active()],carrying:()=>local[active()]?.kind==='dash',draw,hidden:(role:number)=>hidden.has(role),hiding:(role:number)=>local[role]?.kind==='hide'}
}
