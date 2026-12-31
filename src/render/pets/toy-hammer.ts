import {small} from '../hud/compact-look.ts'
import {seatLimit} from '../../world/homes/house-lots.ts'
import {worldNames} from "../online/island-storage.ts"
import {chargeOf,crushTime,hammerReactions,nearestFriend,whirlDelay,type HammerAct,type HammerActor} from '../../world/monsters/toy-hammer.ts'
import {samePlace,type Pose} from '../../world/talk/pair.ts'
import type {Region} from '../../world/land/terrain.ts'
import type {Vehicle} from '../../world/vehicles/garage.ts'
import {islandStorage,seatRole} from '../online/island-storage.ts'
import type {playMenu} from '../hud/play-menu.ts'
import type {friend} from '../people/friends.ts'

const preferences=new Map<number,boolean>()
const key=(role:number)=>'kkuik.toy-hammer.'+role
export function enabled(role:number){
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
  option.textContent='뿅망치와 펫 장난'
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
 kind?:()=>number,get?: (role:number)=>Pose|null,riding:(seat:number)=>Vehicle|undefined,
 hidden?:(role:number)=>boolean,blocked:()=>boolean,notice:(text:string)=>void
}
export function hammerControls(ctx:Controls){
 const {button,fun}=ctx
 const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
 const phone=typeof matchMedia==='function'?matchMedia(small):undefined
 let away:Array<number|undefined>=[],acts:HammerAct[]=[]
 let hold:{role:number,target:number,start:number,pointer?:number}|undefined
 const crushed:({power:number,start:number}|undefined)[]=[]
 const cancel=()=>{hold=undefined;fun.relax()}
 const charge=()=>hold?chargeOf(ctx.now()-hold.start):0
 const samples:({pose:Pose,t:number}|undefined)[]=[]
 const kind=()=>ctx.kind?.()||undefined
 const owner=()=>seatRole(ctx.active())
 function nearby(){
  const t=ctx.now(),people:HammerActor[]=[]
  for(let i=0;i<ctx.players.length;i++){
   if(ctx.get&&i!==ctx.active())continue
   const actor=ctx.players[i]!.root
   if(!actor.visible)continue
   const role=seatRole(i),{x,y,z}=actor.position
   if(ctx.hidden?.(role))continue
   people.push({role,x,y,z,...fun.packet(t,i),hammerKind:i===ctx.active()?kind():undefined,hammerOff:enabled(role)?undefined:true,vehicle:ctx.riding(i)})
  }
  if(ctx.get)for(let role=0;role<seatLimit();role++){
   if(role===owner())continue
   const p=ctx.get(role)
   if(!p||ctx.hidden?.(role)||!samePlace(p,ctx.zone(),ctx.seed())){samples[role]=undefined;continue}
   if(samples[role]?.pose!==p)samples[role]={pose:p,t}
   // Match the interpolated swing between network samples; never restart a stale hit.
   people.push(p.action==='hammer'?{...p,age:p.age+t-samples[role]!.t}:p)
  }
  return people
 }
 function aim(){
  if(!fun.canSwing()&&!fun.whirling()||ctx.blocked())return
  if(!enabled(owner())){ctx.notice('생활 메뉴에서 뿅망치 놀이를 켜 줘.');return}
  const target=nearestFriend(nearby(),owner())
  if(!target){ctx.notice('뿅망치 놀이를 허용한 친구 옆에 서 줘.');return}
  return target
 }
 function begin(pointer?:number){
  if(hold)return
  const target=aim()
  if(target)hold={role:owner(),start:ctx.now(),target:target.role,pointer}
 }
 function release(pointer?:number){
  if(!hold||pointer!==hold.pointer)return
  const saved=hold,power=charge(),target=saved.role===owner()?aim():undefined
  if(target?.role!==saved.target){cancel();return}
  hold=undefined
  fun.swing(target,power);button.hidden=true
 }
 if(typeof window!=='undefined'){
  window.addEventListener('keyup',e=>{if(e.code==='KeyH')release()})
  window.addEventListener('blur',cancel)
  button.style.touchAction='none'
  // Releasing hides this button. Suppress the synthetic tap on the control
  // that takes its place, while leaving pointer and keyboard activation intact.
  button.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
  button.oncontextmenu=e=>e.preventDefault()
 }
 button.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return
  begin(e.pointerId)
  if(hold?.pointer===e.pointerId)button.setPointerCapture(e.pointerId)
 }
 button.onpointerup=e=>release(e.pointerId)
 button.onpointercancel=button.onlostpointercapture=e=>{if(hold?.pointer===e.pointerId)cancel()}
 button.onclick=e=>{if(!e?.detail&&!hold){begin();release()}}
 return {
  key(e:KeyboardEvent){
   if(e.code!=='KeyH'||e.altKey||e.ctrlKey||e.metaKey)return false
   if(!e.repeat){e.preventDefault();begin()}
   return true
  },
  release,pressures:()=>acts,directions:()=>away,
  packet(interrupted=false){
   if(!enabled(owner()))return {hammerOff:true as const}
   const {action,hammerPower}=fun.packet(ctx.now()),hammerKind=kind()
   return interrupted||action!=='hammer'?{}:{...(hammerPower?{hammerPower}:{}),...(hammerKind?{hammerKind}:{})}
  },
  tick(){
   const people=nearby(),t=ctx.now(),whirling=fun.whirling()
   // Whoever was picked stays picked while the hammer whirls.
   const target=nearestFriend(whirling&&hold?people.filter(p=>p.role===hold!.role||p.role===hold!.target):people,owner())
   button.hidden=!target||!fun.canSwing()&&!whirling||ctx.blocked()
   if(hold&&(button.hidden||hold.role!==owner()||target?.role!==hold.target)||whirling&&!hold)cancel()
   else if(hold&&!whirling&&t-hold.start>=whirlDelay)fun.charge(hold.target,hold.start)
   if(target&&!button.hidden){
    const label=hold?(charge()===100?'최대 파워! 놓기':'모으는 중 '+charge()+'%'):(touch?'':'H · ')+(phone?.matches?'':worldNames[target.role]+' ')+'뿅망치 꾹'
    if(button.textContent!==label)button.textContent=label
   }
   const reaction=hammerReactions(people);away=reaction.away
   const me=people.find(p=>p.role===owner())
   acts=away.map((_,role)=>{
    // The flattened friend keeps an own clock, so a late packet still shows all of it.
    if(reaction.pressure[role]&&!crushed[role])crushed[role]={power:reaction.pressure[role]!,start:t-reaction.since[role]!}
    const flat=crushed[role],from=people.find(p=>p.role===role),to=from?.hammerPower&&people.find(p=>p.role===from.hammerTarget)
    if(flat&&t-flat.start>=crushTime)crushed[role]=undefined
    return {kind:from?.hammerKind,far:me&&from?Math.hypot(from.x-me.x,from.z-me.z):0,crush:crushed[role]&&{power:flat!.power,age:t-flat!.start},
     ...(from&&to?{power:from.hammerPower!/100,reach:Math.hypot(to.x-from.x,to.z-from.z)}:{})}
   })
   if(hold&&acts[owner()]?.crush)cancel()
   return reaction.hits
  }
 }
}
