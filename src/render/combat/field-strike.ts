import {Vector3,type Group,type Object3D,type Scene} from 'three'
import {islandNow} from '../../island-time.ts'
import {weaponArm} from '../../world/combat/swing.ts'
import {canStrike,isWeapon,type Tool,type Weapon} from '../../world/forge/equipment.ts'
import {walkingGround as ground} from '../../world/travel/journey.ts'
import {bonusMileage,monsterMileage,monsterMileageRange} from '../../world/shops/mileage.ts'
import {tellNews} from '../../world/residents/dialogue/island-news.ts'
import type {Settlement} from '../../world/land/settlement.ts'
import type {Region} from '../../world/land/terrain.ts'
import {chosenRare} from '../../world/forge/rare-weapons.ts'
import {fieldPower} from '../../world/forge/workbench.ts'
import {beast,type Local} from '../talk/community.ts'
import type {SharedHunt} from '../monsters/hunt-sync.ts'
import {braceMonster} from '../monsters/monster.ts'
import {healthOf} from '../wildlife/wild-health.ts'
import {impact} from './impact.ts'
import {coinsFor,spoils} from './spoils.ts'

const gear=['자석 · 줍기 범위 증가','망치 · 공격력 증가','복주머니 · 추가 마일'],respawn=50
type Frame={id:Region,seed:number,t:number,actor:Object3D,tool:Tool}
type Shop={state:()=>Settlement,spend:(type:'loot',i:number,miles:number)=>boolean}
type Aim={npc:Local,tool:Weapon}|undefined
/** The weapon in hand on 꾸익섬 and its travel islands: it swings whenever it is asked to, and whoever stands in reach is struck. */
export function fieldStrike(scene:Scene,shop:Shop,notice:(s:string)=>void,record:(id:Region,slot:number)=>boolean,hunt?:SharedHunt){
 const hidden=new Map<Group,number>(),here=new Vector3()
 let now:Frame|undefined,fallen:{x:number,y:number,z:number}|undefined
 const heap=spoils(scene,(x,z)=>now?ground(now.id,now.seed,x,z)??null:null)
 function leave(miles:number,kind:number,big:boolean){
  const said=(big?'대박! ':'')+'+'+miles+'마일'+(kind<3?' · 펫 '+gear[kind]:'')
  if(!fallen||!now){notice(said);return}
  heap.drop(fallen,{coins:coinsFor(miles),gift:kind<3?kind:undefined},now.t,()=>notice(said))
 }
 if(hunt)hunt.earned=({miles,gear})=>{const kind=gear.findIndex(n=>n>0);leave(miles,kind<0?3:kind,false)}
 /** The wild monster beside us, when the weapon in hand can reach it. */
 function foe(){
  const npc=beast,f=now,health=npc&&healthOf(npc.model)
  if(!f||!npc||npc.fieldSlot===undefined||!npc.model.visible||hidden.has(npc.model)||!health?.hp)return
  const p=f.actor.position,far=Math.max(0,Math.hypot(npc.x-p.x,npc.z-p.z)-health.reach)
  // Not through a cliff: whoever stands far above or below is out of reach.
  if(Math.abs((ground(f.id,f.seed,npc.x,npc.z)??p.y)-p.y)>3)return
  return {npc,health,close:canStrike(f.tool,far),linked:!hunt||hunt.can(f.id,f.seed,npc.fieldSlot,health.maxHp)}
 }
 const arm=weaponArm<Aim>(()=>{
  const f=now!,near=foe(),p=f.actor.position
  if(isWeapon(f.tool))impact.begin?.(f.actor,f.tool,chosenRare(shop.state(),f.tool))
  // It may be reeling or in the middle of a pounce: turn to the body, not to the place it walks around.
  if(near){near.npc.model.getWorldPosition(here);f.actor.rotation.y=Math.atan2(here.x-p.x,here.z-p.z)}
  const sure=near?.close&&near.linked?near.npc:undefined
  f.actor.userData.aim=sure?.model??null
  if(near?.close&&!near.linked)void hunt!.refresh()
  return sure&&{npc:sure,tool:f.tool as Weapon}
 },aim=>{
  const f=now!,health=aim&&healthOf(aim.npc.model)
  if(!aim||!health?.hp||!aim.npc.model.visible||hidden.has(aim.npc.model)||f.tool!==aim.tool)return
  const {npc}=aim,{id,seed}=f,slot=npc.fieldSlot!,power=fieldPower(shop.state(),aim.tool),{x,z}=f.actor.position
  // Knocked out over the edge of an island, it leaves its coins where it stood, or else beside the hunter.
  const spot=()=>{npc.model.getWorldPosition(here);for(const p of [here,npc,f.actor.position]){const y=ground(id,seed,p.x,p.z);if(Number.isFinite(y)){fallen={x:p.x,y:y!,z:p.z};return}}}
  if(hunt){
   const place={x,z,yaw:f.actor.rotation.y},won=()=>{record(id,slot)}
   if(hunt.hit?.(id,seed,slot,health.maxHp,place,power,won)){spot();health.sync(hunt.entry(id,seed,slot,health.maxHp)?.hp??health.hp)}
   else if(!hunt.hit){spot();void hunt.attack(id,seed,slot,health.maxHp,place,won)}
   return
  }
  spot()
  if(!impact.after)braceMonster(npc.model)
  if(health.hit(power)>0)return
  hidden.set(npc.model,f.t+respawn)
  // The reward goes into the bag now; what lies on the ground cannot be lost.
  const kind=Math.random()<.4?Math.floor(Math.random()*3):3,miles=monsterMileage(health.worth,Math.random()),more=shop.state().gear[2]?5:0
  const added=record(id,slot)
  tellNews({kind:'monster'},islandNow())
  if(shop.spend('loot',kind,miles))leave(miles+more,kind,!!bonusMileage(monsterMileageRange(health.worth),miles))
  if(added)notice('도감 등록 · '+npc.name+'!')
 })
 return {
  foe,arm,busy:(model:Group)=>hidden.has(model),
  tick(f:Frame){
   now=f;for(const [model,until] of hidden){
    if(f.t>=until){model.visible=true;healthOf(model)?.restore();hidden.delete(model)}
    else if(f.t>=until-respawn+.3&&!impact.fall?.(model))model.visible=false
   }
   if(isWeapon(f.tool))arm.tick(f.t);else arm.cancel()
   const p=f.actor.position;heap.tick(f.t,p,shop.state().gear[0]?4:2.6)
  },
  leave(){heap.clear();fallen=undefined;arm.cancel();for(const model of hidden.keys()){model.visible=true;healthOf(model)?.restore()}hidden.clear()}
 }
}
