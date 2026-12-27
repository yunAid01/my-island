import {hideSeekPanel} from '../../render/social/hide-seek.ts'
import {concealed} from '../../world/social/hide-seek.ts'
import type {Pose} from '../../world/pair.ts'
import type {Game} from '../../world/social/game-pose.ts'
import {caughtPet,dashWinner,ownerOf,petAt,type Follower,type Player} from '../../world/social/pet-dash.ts'
import {petNames} from '../../world/pet-looks.ts'
import {enabled} from '../../render/toy-hammer.ts'
import {worldNames} from '../../render/island-storage.ts'
import {drawDash} from '../../render/social/pet-dash.ts'
import type {friend} from '../../render/friends.ts'
import type {petTeams} from '../../render/pet-teams.ts'
import type {yardVisitors} from '../../render/yard-visitors.ts'
import type {playMenu} from '../../render/play-menu.ts'
import type {additionalCompanions} from './additional-companions.ts'

type Context={
 actors:readonly ReturnType<typeof friend>[],active:()=>number,notice:(s:string)=>void,
 get?:(i:number)=>Pose|null,riding:(i:0|1)=>boolean,fun:ReturnType<typeof playMenu>,
 companions:ReturnType<typeof petTeams>,extraFollowers:ReturnType<typeof additionalCompanions>,school:ReturnType<typeof yardVisitors>
}
export function islandGames(ctx:Context){
 const {actors,active,notice}=ctx,local:(Game|undefined)[]=[]
 const panel=hideSeekPanel(!!ctx.get,local,notice)
 const hidden=new Set<number>()
 const button=document.createElement('button')
 button.id='petDash';button.hidden=true
 document.getElementById('toyHammer')!.before(button)
 const people:Player[]=[],pets:Follower[]=[]
 let now=0,home=false,nextSample=0
 function pet(slot:number){
  const id=petAt(slot),owner=ownerOf(slot)
  if(!id)return
  const root=id==='siru'||(owner>>1)!==(active()>>1)?ctx.extraFollowers.pet(slot):
   ctx.companions.model(owner%2 as 0|1,id).root
  return root?.visible&&!ctx.school.staying(root)?root:undefined
 }
 function sample(){
  people.length=pets.length=0
  for(const [role,actor] of actors.entries()){
   if(ctx.get&&role!==active()){
    const peer=ctx.get(role)
    if(peer?.zone==='home')people.push(peer)
   }else if(actor.root.visible){
    const seat=role%2 as 0|1,{x,y,z}=actor.root.position
    people.push({role,x,y,z,action:ctx.fun.packet(0,seat).action,game:local[role],
     hammerOff:enabled(role)?undefined:true,rail:ctx.riding(seat)?true:undefined,...ctx.school.packet(seat)})
   }
  }
  for(const p of people){
   if(p.role===active())continue
   for(let slot=p.role*5;slot<p.role*5+5;slot++){
    const root=pet(slot)
    if(root){const {x,y,z}=root.position;pets.push({slot,x,y,z})}
   }
  }
 }
 function heldByFriend(){
  return people.find(p=>p.game?.kind==='dash'&&ownerOf(p.game.slot)===active()&&dashWinner(p.game.slot,people,now)===p)
 }
 function choice(){
  const me=people.find(p=>p.role===active())
  if(!me||!home)return
  const g=me.game
  if(heldByFriend())return {label:'내 펫 부르기',game:{kind:'recall' as const,until:now+5000}}
  if(g?.kind==='dash')return {label:'내려주기 · '+Math.ceil((g.until-now)/1000)+'초',game:undefined}
  const game=caughtPet(me,people,pets,now)
  if(game)return {label:petNames[petAt(game.slot)!]+' 안고 튀기',game}
 }
 button.onclick=()=>{
  if(!home||!ctx.fun.canSwing())return
  sample()
  const pick=choice()
  if(!pick)return
  local[active()]=pick.game;nextSample=0
  notice(pick.game?.kind==='dash'?'잡아 봐! 12초 뒤에 '+worldNames[ownerOf(pick.game.slot)]+'에게 돌아가요.':'다시 주인 곁으로!')
 }
 function tick(time:number,onHome:boolean){
  now=Math.floor(time);home=onHome
  if(!home){panel.reset();hidden.clear();local.length=0;button.hidden=true;nextSample=0;return}
  if(now<nextSample&&now>nextSample-100)return
  nextSample=now+80
  sample()
  const me=people.find(p=>p.role===active())
  hidden.clear()
  if(me){
   panel.tick(me,people,now)
   for(const p of people)if(concealed(p,me,people,now))hidden.add(p.role)
  }else panel.reset()
  for(const p of people){
   const g=local[p.role]
   if(!g)continue
   if(g.kind==='dash'&&(dashWinner(g.slot,people,now)!==p||!pet(g.slot))){
    local[p.role]=undefined
    if(p.role===active())notice('펫이 주인에게 돌아갔어요!')
   }else if(g.kind==='recall'&&g.until<=now)local[p.role]=undefined
  }
  const pick=choice()
  button.hidden=!pick||!ctx.fun.canSwing()
  if(pick&&button.textContent!==pick.label)button.textContent=pick.label
 }
 function draw(frame:()=>void){
  if(!home)return frame()
  let render=frame
  for(const p of people){
   const g=p.game
   if(g?.kind!=='dash'||dashWinner(g.slot,people,now)!==p)continue
   const root=pet(g.slot),actor=actors[p.role],next=render
   if(root&&actor?.root.visible)render=()=>drawDash(actor,root,now/1000,next)
  }
  if(!hidden.size)return render()
  const restore=[]
  for(const role of hidden){
   const actor=actors[role]?.root
   if(actor?.visible)restore.push(actor)
   for(let slot=role*5;slot<role*5+5;slot++){
    const root=pet(slot)
    if(root)restore.push(root)
   }
  }
  for(const o of restore)o.visible=false
  try{render()}finally{for(const o of restore)o.visible=true}
 }
 return {tick,packet:()=>local[active()],draw,hidden:(role:number)=>hidden.has(role),hiding:(role:number)=>local[role]?.kind==='hide'}
}
