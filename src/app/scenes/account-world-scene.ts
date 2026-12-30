// Read-only account-world presence preview. It deliberately has no profile,
// inventory, quest, pair, NPC or legacy storage controllers.
import * as T from 'three'
import {accountPreviewResidents} from './account-preview-residents.ts'
import {accountPreviewHouses} from './account-preview-houses.ts'
import {homeScene} from './home-scene.ts'
import {friend} from '../../render/people/friends.ts'
import {applyAvatar} from '../../render/people/player-avatar.ts'
import {lookOf} from '../../world/wardrobe/hair.ts'
import {dressPlayer} from '../../render/player-clothes.ts'
import {workDuration} from '../../world/farming/farm-motion.ts'
import {peerMotion} from '../../world/social/peer-motion.ts'
import {advance,walkingGround,span,rise} from '../../world/travel/journey.ts'
import {townBlocked} from '../../world/plaza/new-town.ts'
import {streetBlocked} from '../../world/plaza/high-street.ts'
import {stageBlocked} from '../../world/plaza/concert.ts'
import {fishingStoreBlocked} from '../../world/fishing/market/fishing-store.ts'
import {fishMarketBlocked} from '../../world/fishing/market/fish-market.ts'
import {tailorBlocked} from '../../world/shops/tailor-shop.ts'
import {nurseryBlocked} from '../../world/homes/boksul-yard.ts'
import {garageBlocked} from '../../world/vehicles/village-garage.ts'
import {barbecueBlocked} from '../../world/plaza/barbecue.ts'
import {mailboxBlocked} from '../../world/mail/mailbox.ts'
import {isPlay} from '../../world/fair/play.ts'
import {isWeapon} from '../../world/forge/equipment.ts'
import type {Lease,PublicBody,PublicPeer} from '../network/world-presence-client.ts'

const blocked=(x:number,z:number)=>townBlocked(x,z)||streetBlocked(x,z)||stageBlocked(x,z)||fishingStoreBlocked(x,z)||fishMarketBlocked(x,z)||tailorBlocked(x,z)||nurseryBlocked(x,z)||garageBlocked(x,z)||barbecueBlocked(x,z)||mailboxBlocked(x,z,true)
// Local read-only proof is confined to the plaza lane: no shared mutable plots
// or private home entry. The real terrain and static blockers still apply.
const plazaLane=(x:number,z:number)=>Math.abs(x)>8||z<-2||z>4||blocked(x,z)
export function accountWorldStep(p:PublicBody,dx:number,dz:number,dt:number):PublicBody{
 const next=advance('home',0,p.x,p.z,dx,dz,dt,plazaLane)
 return {...p,...next,yaw:dx||dz?Math.atan2(dx,dz):p.yaw}
}
export function accountWorldSpawn(role:number):PublicBody{
 const x=(role-2)*3,z=1.6,y=walkingGround('home',0,x,z)
 if(!Number.isInteger(role)||role<0||role>4||y===null||plazaLane(x,z))throw Error('Invalid plaza seat')
 return {zone:'home',seed:0,x,y,z,yaw:0,wave:false,action:'',age:0}
}
type Entry={actor:ReturnType<typeof friend>,motion:ReturnType<typeof peerMotion>,generation:number,serial:number,sample:PublicBody,stamp:number}
export function accountWorldScene(scene:T.Scene,lease:Lease){
 const base=homeScene(scene)
 base.home.scale.set(span,rise,span)
 for(const actor of base.players)actor.root.removeFromParent()
 const residents=accountPreviewResidents(scene,lease),houses=accountPreviewHouses(base.home)
 const actors=new Map<number,Entry>()
 const events=new Map<number,PublicPeer[]>()
 const active=new Map<number,{event:PublicPeer,start:number}>()
 function enqueue(event:PublicPeer){
  if(event.role===lease.role||event.role<0||event.role>=lease.capacity)return false
  const queue=events.get(event.role)??[]
  if(queue.length>=24)return false
  queue.push(event);events.set(event.role,queue);return true
 }
 function drawPeer(peer:PublicPeer,t:number,mine=false,authoritative=false,interpolated=false){
  if(peer.body.zone!=='home'||peer.body.seed!==0)return
  let e=actors.get(peer.role)
  if(!e||e.generation!==peer.generation){
   e?.actor.root.removeFromParent()
   const actor=friend(scene,peer.role===1);actor.root.name='account-seat-'+peer.role
   e={actor,motion:peerMotion(.5),generation:peer.generation,serial:-1,sample:peer.body,stamp:t};actors.set(peer.role,e)
  }
  if(e.serial!==peer.serial||mine){e.serial=peer.serial;e.sample=peer.body;e.stamp=t}
  const p=e.sample,root=e.actor.root
  const motion=e.motion(p,t,mine&&!authoritative||!root.visible)
  if(interpolated&&root.visible)motion.step=Math.hypot(motion.x-root.position.x,motion.z-root.position.z)
  root.visible=true;root.position.set(motion.x,motion.y,motion.z);root.rotation.y=motion.yaw
  applyAvatar(root,lookOf(p));dressPlayer(root,p.wearing,p.hat)
  const q=events.get(peer.role)??[]
  let event=active.get(peer.role)
  if(event&&(event.event.generation!==peer.generation||t-event.start>Math.max(.18,workDuration(event.event.body.action)))){active.delete(peer.role);event=undefined}
  while(q[0]&&q[0].generation!==peer.generation)q.shift()
  if(!event&&q.length){event={event:q.shift()!,start:t};active.set(peer.role,event)}
  const a=event?.event.body??p,age=event?t-event.start+a.age:p.age+Math.max(0,t-e.stamp)
  e.actor.animate(t,motion.step>.001?1:0,p.wave,motion.step,a.tool??p.tool??'',p.relic,p.gear)
  const work=!isPlay(a.action)&&!isWeapon(a.action)&&a.action!=='fish'&&age<workDuration(a.action)?a.action:''
  e.actor.work(work,age,a.crop)
  if(isWeapon(a.action))e.actor.strike(a.action,age)
  root.userData.action=work
 }
 function draw(local:PublicBody,peers:PublicPeer[],t:number,authoritative=false,interpolated=false,now=Date.now()){
  const visible=new Set([lease.role,...peers.filter(p=>p.body.zone==='home'&&p.body.seed===0).map(p=>p.role)])
  for(const [role,e] of actors)if(!visible.has(role)){e.actor.root.removeFromParent();actors.delete(role);events.delete(role);active.delete(role)}
  residents.draw(t,now,[...visible]);if(!residents.plan())houses.clear()
  drawPeer({role:lease.role,generation:lease.generation,serial:0,body:local},t,true,authoritative,interpolated)
  for(const peer of peers)if(peer.role!==lease.role)drawPeer(peer,t)
 }
 function setSeatSnapshot(snapshot:unknown,current:Lease,now=Date.now()){
  const ok=residents.setSeatSnapshot(snapshot,current,now),plan=residents.plan()
  if(ok&&plan)houses.show(plan);else houses.clear()
  return ok
 }
 function clearRoster(){residents.clear();houses.clear()}
 return {base,draw,enqueue,actors,setSeatSnapshot,clearRoster,residents,houses}
}
