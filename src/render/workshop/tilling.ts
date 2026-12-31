import type {Camera} from 'three'
import {laterRoom} from '../../app/later-room.ts'
import {canTill,freeSpot,regionPlots,type Point} from '../../world/farming/free-farm.ts'
import {plotCenters} from '../../world/farming/fields.ts'
import {bedSites,eastOpen,nearMeadow} from '../../world/farming/meadow.ts'
import {aimTill,meadowReach,standsOn,tillReach,type Cell} from '../../world/farming/till-aim.ts'
import {savedIn,worldIn} from '../../world/homestead/isle-frame.ts'
import {ground} from '../../world/travel/journey.ts'
import type {CloseUp,Host,WorkshopState} from './contracts.ts'

type Square=Cell&{dig:()=>void}
type Input={
 ctx:Pick<Host,'region'|'variant'|'player'|'onHome'|'notice'|'lens'>,s:WorkshopState,view:HTMLElement,scene:import('three').Object3D,
 obstacle:(x:number,z:number)=>boolean,free:(spot:Point)=>void,meadow:(i:number)=>void,village:(i:number)=>void
}
const far=12
// With the shovel in hand the next free square always comes first: it is marked
// on the ground, holds still, and a tap on the lawn may name another one.
export function tilling({ctx,s,view,scene,obstacle,free,meadow,village}:Input){
 const art=laterRoom(()=>import('../farming/till-marker.ts').then(m=>({draw:m.tillMarker(scene),under:m.groundUnder})),()=>{})
 let found:Square|undefined,shown:Square|undefined,last:Cell|undefined,pin:Square&{from:Cell}|undefined,stamp='',checked=0,held=0
 const region=ctx.region,here=()=>ctx.player().position
 const square=(cell:Cell):Square|undefined=>{
  const p=savedIn(region(),cell)
  return p&&canTill(s,region(),ctx.variant(),p,obstacle)?{...cell,dig:()=>free(p)}:undefined
 }
 const grass=()=>bedSites.flatMap((p,i)=>s.meadow?.beds[i]||i>=12&&!eastOpen(s)?[]:[{...p,dig:()=>meadow(i)}])
 // The laid-out fields and the meadow have their own squares; elsewhere it is the lawn's grid.
 function near(at:Cell):{cells:Square[],beds:Cell[],reach?:number}{
  if(ctx.onHome()){
   const plots=plotCenters.map(([x,z],i)=>({x,z,i}))
   if(plots.some(p=>Math.hypot(p.x-at.x,p.z-at.z)<2.55))return {beds:[],cells:plots.filter(p=>s.plots[p.i]&&!s.plots[p.i]!.dug&&s.plots[p.i]!.crop<0).map(p=>({x:p.x,z:p.z,dig:()=>village(p.i)}))}
   if(nearMeadow(at.x,at.z))return {beds:[],cells:grass(),reach:meadowReach}
  }
  const mid=freeSpot(at.x,at.z),cells:Square[]=[]
  for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){
   const c={x:mid.x+i*3,z:mid.z+j*3}
   if(Math.hypot(c.x-at.x,c.z-at.z)>tillReach)continue
   const q=square(c);if(q)cells.push(q)
  }
  return {cells,beds:regionPlots(s,region(),ctx.variant()).map(p=>worldIn(region(),p))}
 }
 const pick=(at:Cell)=>near(at).cells.find(c=>Math.abs(c.x-at.x)<=1.6&&Math.abs(c.z-at.z)<=1.6)
 /** Asked every frame while the shovel is out; the ground is read again only after a step. */
 function aim():CloseUp|undefined{
  const p=here(),yaw=ctx.player().rotation.y,now=performance.now()
  const key=[region(),ctx.variant(),Math.round(p.x*7),Math.round(p.z*7),Math.round(yaw*9),s.freePlots?.length,s.eastFarm].join()
  if(key!==stamp||now-checked>450){
   stamp=key;checked=now
   if(pin&&(Math.hypot(p.x-pin.from.x,p.z-pin.from.z)>2.5||!pick(pin)))pin=undefined
   if(pin)found=pin
   else{const {cells,beds,reach}=near(p);found=aimTill(cells,{x:p.x,z:p.z,yaw},beds,last,reach)}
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
  if(Math.abs(hit.x-shown.x)<1.5&&Math.abs(hit.z-shown.z)<1.5){const dig=shown.dig;e.stopImmediatePropagation();pin=undefined;stamp='';dig();return}
  const next=pick(hit)
  if(next){e.stopImmediatePropagation();pin={...next,from:{x:p.x,z:p.z}};stamp=''}
  else if(!standsOn(hit,p))ctx.notice('거기는 밭을 만들 수 없는 자리야. 표시가 뜨는 곳을 골라 줘!')
 })
 return {aim,
  /** Sowing waits while there is a square to turn, unless one stands on the bed itself. */
  sowable:(bed:Cell)=>!shown||standsOn(here(),bed),
  tick(t:number){
   const y=shown&&ground(region(),ctx.variant(),shown.x,shown.z)
   art.ready()?.draw(shown&&typeof y==='number'?{x:shown.x,y,z:shown.z}:undefined,t);shown=undefined
  }}
}
