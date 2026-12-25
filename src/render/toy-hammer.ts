import {worldNames} from "./island-storage.ts"
import {hammerReactions,nearestFriend,type HammerActor} from '../world/toy-hammer.ts'
import {samePlace,type Pose} from '../world/pair.ts'
import type {Region} from '../world/terrain.ts'
import type {Vehicle} from '../world/garage.ts'
import {islandStorage,seatRole} from './island-storage.ts'
import type {playMenu} from './play-menu.ts'
import type {friend} from './friends.ts'

const names=worldNames
const preferences=new Map<number,boolean>()
const key=(role:number)=>'kkuik.toy-hammer.'+role
function enabled(role:number){
 if(!preferences.has(role)){
  let on=true
  try{on=islandStorage.getItem(key(role))!=='off'}catch{/* in-memory choice */}
  preferences.set(role,on)
 }
 return preferences.get(role)!
}

export function hammerSetting(seat:number){
 const role=seatRole(seat),option=document.createElement('button')
 option.id='hammerSetting'
 function refresh(){
  const on=enabled(role)
  option.ariaPressed=String(on)
  option.textContent='친구와 뿅망치 놀이 · '+(on?'허용':'꺼짐')
 }
 option.onclick=()=>{
  const on=!enabled(role)
  preferences.set(role,on)
  try{islandStorage.setItem(key(role),on?'on':'off')}catch{/* use this session */}
  refresh()
 }
 refresh()
 return option
}

type Controls={
 players:readonly ReturnType<typeof friend>[],active:()=>number,now:()=>number,
 zone:()=>Region,seed:()=>number,button:HTMLElement,fun:ReturnType<typeof playMenu>,
 get?: (role:number)=>Pose|null,riding:(seat:number)=>Vehicle|undefined,
 blocked:()=>boolean,notice:(text:string)=>void
}
export function hammerControls(ctx:Controls){
 const {button,fun}=ctx
 let away:Array<number|undefined>=[]
 const samples:({pose:Pose,t:number}|undefined)[]=[]
 const owner=()=>seatRole(ctx.active())
 function nearby(){
  const t=ctx.now(),people:HammerActor[]=[]
  for(let i=0;i<ctx.players.length;i++){
   if(ctx.get&&i!==ctx.active())continue
   const actor=ctx.players[i]!.root
   if(!actor.visible)continue
   const role=seatRole(i),{x,y,z}=actor.position
   people.push({role,x,y,z,...fun.packet(t,i),hammerOff:enabled(role)?undefined:true,vehicle:ctx.riding(i)})
  }
  if(ctx.get)for(let role=0;role<4;role++){
   if(role===owner())continue
   const p=ctx.get(role)
   if(!p||!samePlace(p,ctx.zone(),ctx.seed())){samples[role]=undefined;continue}
   if(samples[role]?.pose!==p)samples[role]={pose:p,t}
   // Match the interpolated swing between network samples; never restart a stale hit.
   people.push(p.action==='hammer'?{...p,age:p.age+t-samples[role]!.t}:p)
  }
  return people
 }
 function press(){
  if(!fun.canSwing()||ctx.blocked())return
  if(!enabled(owner())){ctx.notice('생활 메뉴에서 뿅망치 놀이를 켜 줘.');return}
  const target=nearestFriend(nearby(),owner())
  if(!target){ctx.notice('뿅망치 놀이를 허용한 친구 옆에 서 줘.');return}
  fun.swing(target);button.hidden=true
 }
 button.onclick=press
 return {
  key(e:KeyboardEvent){
   if(e.code!=='KeyH'||e.altKey||e.ctrlKey||e.metaKey)return false
   if(!e.repeat){e.preventDefault();press()}
   return true
  },
  directions:()=>away,
  packet:()=>enabled(owner())?{}:{hammerOff:true as const},
  tick(){
   const people=nearby(),target=nearestFriend(people,owner())
   button.hidden=!target||!fun.canSwing()||ctx.blocked()
   if(target&&!button.hidden){
    const label='H · '+names[target.role]+' 뿅망치'
    if(button.textContent!==label)button.textContent=label
   }
   const reaction=hammerReactions(people);away=reaction.away;return reaction.hits
  }
 }
}
