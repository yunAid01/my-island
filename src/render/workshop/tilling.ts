import type {Camera} from 'three'
import {laterRoom} from '../../app/later-room.ts'
import {canTill,regionPlots,type Point} from '../../world/farming/free-farm.ts'
import {farmCenters,farmSoil} from '../../world/farming/farm-beds.ts'
import {onFarm} from '../../world/farming/fields.ts'
import {aimTill,before,lawnSpots,meadowReach,standsOn,type Cell} from '../../world/farming/till-aim.ts'
import {savedIn,worldIn} from '../../world/homestead/isle-frame.ts'
import {ground} from '../../world/travel/journey.ts'
import type {CloseUp,Host,WorkshopState} from './contracts.ts'

type Square=Cell&{dig:()=>void}
type Input={
 ctx:Pick<Host,'region'|'variant'|'player'|'onHome'|'notice'|'lens'>,s:WorkshopState,view:HTMLElement,scene:import('three').Object3D,
 obstacle:(x:number,z:number)=>boolean,free:(spot:Point)=>void,farm:(slot:number)=>void
}
const far=12
// With the shovel in hand the next free square always comes first: it is marked
// on the ground, holds still, and a tap on the lawn may name another one.
export function tilling({ctx,s,view,scene,obstacle,free,farm}:Input){
 const art=laterRoom(()=>import('../farming/till-marker.ts').then(m=>({draw:m.tillMarker(scene),under:m.groundUnder})),()=>{})
 let found:Square|undefined,shown:Square|undefined,last:Cell|undefined,pin:Square&{from:Cell}|undefined,stamp='',checked=0,held=0
 const region=ctx.region,here=()=>ctx.player().position
 const square=(cell:Cell):Square|undefined=>{
  const p=savedIn(region(),cell)
  return p&&canTill(s,region(),ctx.variant(),p,obstacle)?{...cell,dig:()=>free(p)}:undefined
 }
 const laid=()=>farmSoil(s).flatMap((p,i)=>p&&!p.dug&&p.crop<0?[{x:farmCenters[i]![0],z:farmCenters[i]![1],dig:()=>farm(i)}]:[])
 const farmhand=(at:Cell)=>ctx.onHome()&&onFarm(at.x,at.z)
 // The farm has its own squares; on open lawn the bed goes where one points.
 function lawn(want:Cell,who:Cell,last?:Cell){
  const beds=regionPlots(s,region(),ctx.variant()).map(p=>worldIn(region(),p))
  for(const c of lawnSpots(want,who,beds,last)){const q=square(c);if(q)return q}
 }
 function pick(at:Cell){
  const c=farmhand(at)?aimTill(laid(),{...at,yaw:0},[],undefined,2.4):lawn(at,at)
  return c&&Math.abs(c.x-at.x)<=1.6&&Math.abs(c.z-at.z)<=1.6?c:undefined
 }
 const available=(c:Cell)=>farmhand(c)?laid().some(q=>q.x===c.x&&q.z===c.z):!!square(c)
 /** Asked every frame while the shovel is out; the ground is read again only after a step. */
 function aim():CloseUp|undefined{
  const p=here(),yaw=ctx.player().rotation.y,now=performance.now()
  const key=[region(),ctx.variant(),Math.round(p.x*7),Math.round(p.z*7),Math.round(yaw*9),s.freePlots?.length,s.eastFarm].join()
  if(key!==stamp||now-checked>450){
   stamp=key;checked=now
   if(pin&&(Math.hypot(p.x-pin.from.x,p.z-pin.from.z)>2.5||!available(pin)))pin=undefined
   if(pin)found=pin
   else{const who={x:p.x,z:p.z,yaw};found=farmhand(p)?aimTill(laid(),who,[],last,meadowReach):lawn(before(who),who,last)}
   last=found
  }
  shown=found
  if(!found)return
  const dig=()=>{const at=found;pin=undefined;stamp='';held&&=now+300;at?.dig()}
  if(held&&now>held)dig()
  return {label:'밭 일구기',hold:true,run:dig}
 }
 // A button kept down goes on to the next square, like the key.
 document.getElementById('quick')?.addEventListener('pointerdown',()=>{held=performance.now()+420})
 for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>{held=0})
 view.addEventListener('click',e=>{
  const room=art.ready(),lens=ctx.lens?.() as Camera|undefined
  if(!shown||!room||!lens)return
  const hit=room.under(e,view,lens,(x,z)=>ground(region(),ctx.variant(),x,z)),p=here()
  if(!hit||Math.hypot(hit.x-p.x,hit.z-p.z)>far)return
  if(Math.abs(hit.x-shown.x)<1.25&&Math.abs(hit.z-shown.z)<1.42){const dig=shown.dig;e.stopImmediatePropagation();pin=undefined;stamp='';dig();return}
  const next=pick(hit)
  if(next){e.stopImmediatePropagation();pin={...next,from:{x:p.x,z:p.z}};stamp=''}
  else if(!standsOn(hit,p))ctx.notice('거기는 밭을 만들 수 없는 자리야. 표시가 뜨는 곳을 골라 줘!')
 })
 return {aim,
  /** `going` is the bed that is being given back to the lawn; it is marked first. */
  tick(t:number,going?:Cell){
   const at=going??shown,y=at&&ground(region(),ctx.variant(),at.x,at.z)
   art.ready()?.draw(at&&typeof y==='number'?{x:at.x,y,z:at.z}:undefined,t,!!going);shown=undefined
  }}
}
