import {islandNow} from '../../island-time.ts'
import {finds,forageSites,gather as pickPlant,nearFind,remaining as regrowthLeft} from '../../world/nature/forage.ts'
import {trees} from '../../world/land/walk.ts'
import {span} from '../../world/harbor/harbor.ts'
import {harvested as harvestEvent} from '../online/harvest-events.ts'
import type {Host,WorkshopState} from './contracts.ts'
type Controls={ctx:Host,s:WorkshopState,panel:HTMLDialogElement,working:()=>boolean,resourceState:()=>WorkshopState,save:()=>boolean,
 temporary:()=>boolean,distance:(x:number,z:number)=>number,blocked:(x:number,z:number)=>boolean,begin:(kind:'flower'|'mushroom',slot:number)=>void}
export function forageControls({ctx,s,panel,working,resourceState,save,temporary,distance,blocked,begin}:Controls){
 const patches=forageSites(),resources=ctx.resources
 function gather(){
  if(!ctx.onHome()||working()||panel.open)return
  const spot=nearFind(patches.filter(p=>!resources||resources.can('home',0,p.kind,p.slot)),resourceState(),ctx.player().position,islandNow())
  if(!spot)return
  const {name}=finds[spot.kind]
  return {label:name+' 줍기',run:()=>{
   if(!ctx.onHome()||working()||panel.open)return
   if(ctx.profile?.locked()){ctx.notice('저장 상태를 먼저 확인해 줘.');return}
   const actor=ctx.player()
   if(resources){
    if(!resources.can('home',0,spot.kind,spot.slot))return
    actor.rotation.y=Math.atan2(spot.x-actor.position.x,spot.z-actor.position.z)
    begin(spot.kind,spot.slot);return
   }
   if(!pickPlant(s,spot,actor.position,islandNow()))return
   actor.rotation.y=Math.atan2(spot.x-actor.position.x,spot.z-actor.position.z)
   harvestEvent(spot.kind)
   save()
   ctx.notice(name+' +1 · 가방에 '+s.forage![spot.kind]+'개'+(temporary()?' · 이번 접속 동안만 보관돼.':' · 15분 뒤에 다시 자라.'))
  }}
 }
 function findPlant(kind:keyof typeof finds){
  if(!ctx.onHome()){ctx.notice('꾸익 섬에서 채집할 수 있어.');return}
  const now=islandNow()
  const target=patches.filter(p=>p.kind===kind&&(!resources?!regrowthLeft(s.forage,p.slot,now):resources.can('home',0,p.kind,p.slot))&&!blocked(p.x,p.z))
   .sort((a,b)=>distance(a.x,a.z)-distance(b.x,b.z)).find(p=>!trees.some(([x,z])=>Math.hypot(p.x-x*span,p.z-z*span)<4.5))
  if(!target){ctx.notice('조금 뒤에 다시 찾아보자. 15분마다 새로 자라.');return}
  ctx.walk(target.x,target.z,()=>ctx.notice(finds[kind].name+' 옆이야. 걸어서 가까이 가서 줍기를 눌러 봐!'))
 }
 return {gather,findPlant}
}
