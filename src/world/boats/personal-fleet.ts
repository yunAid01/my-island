// Standalone local pilot. Does not change the production watercraft.js wire contract.
import {watercraft} from './watercraft.js'
export type WaterState={x:number,z:number,yaw:number,speed:number}
export const personalCraftOrder=['raft','kayak','pedal','banana','motorboat','skiff','sailboat','yacht','catamaran','cruise'] as const
export type PersonalCraft=typeof personalCraftOrder[number]
export const personalBoats={...watercraft,
 kayak:{name:'노을 물결 카약',price:80,speed:4.65,turn:3.0,clearance:2.6},
 pedal:{name:'백조 페달보트',price:140,speed:5.4,turn:2.2,clearance:2.25},
 skiff:{name:'행운 낚시보트',price:800,speed:10.5,turn:2.25,clearance:3.25},
 catamaran:{name:'쌍둥이바람 쌍동선',price:2200,speed:13,turn:1.5,clearance:3.9},
 sailboat:{name:'노을 돛단배',price:950,speed:11.1,turn:2.05,clearance:3.05},
 cruise:{name:'꾸익 별빛 유람선',price:2800,speed:13.5,turn:1.35,clearance:5.2}}
export type Fleet={miles:number,owned:PersonalCraft[],equipped:PersonalCraft}
export type Spot={x:number,z:number}
export const isPersonalCraft=(value:unknown):value is PersonalCraft=>typeof value==='string'&&personalCraftOrder.some(id=>id===value)
export const personalFleet=(miles=0):Fleet=>({miles:Number.isSafeInteger(miles)&&miles>=0?miles:0,owned:['raft'],equipped:'raft'})
export function validFleet(value:unknown):value is Fleet{
 if(!value||typeof value!=='object')return false
 const f=value as Fleet
 return Number.isSafeInteger(f.miles)&&f.miles>=0&&Array.isArray(f.owned)&&
  f.owned.length>0&&f.owned.length<=personalCraftOrder.length&&
  Object.keys(f.owned).length===f.owned.length&&f.owned.every((id,i)=>id===personalCraftOrder[i])&&f.owned.includes(f.equipped)
}
export function buyPersonalBoat(f:Fleet,id:PersonalCraft):boolean{
 if(!validFleet(f)||!isPersonalCraft(id)||id!==personalCraftOrder[f.owned.length]||f.miles<personalBoats[id].price)return false
 f.miles-=personalBoats[id].price;f.owned=[...f.owned,id];f.equipped=id;return true
}
export function selectPersonalBoat(f:Fleet,id:PersonalCraft):boolean{
 if(!validFleet(f)||!f.owned.includes(id))return false
 f.equipped=id;return true
}
// The illustrative bay is separate from the production home island coordinate system.
export const bay={x:55,z:48} as const
export const bayIslands=[{x:0,z:0,r:18.8},{x:29,z:-25,r:6},{x:-30,z:-18,r:5.5}] as const
export const personalDocks=Array.from({length:5},(_,seat)=>({seat,x:(seat-2)*12,z:30,yaw:Math.PI/2}))
export const berthDeck={minX:-30,maxX:30,minZ:36.45,maxZ:38.35}
export type WaterObstacle=Spot&{clearance:number}
const distanceToDeck=(p:Spot)=>Math.hypot(Math.max(berthDeck.minX-p.x,0,p.x-berthDeck.maxX),Math.max(berthDeck.minZ-p.z,0,p.z-berthDeck.maxZ))
export function personalBerth(seat:number):WaterState|undefined{
 const d=Number.isSafeInteger(seat)?personalDocks[seat]:undefined
 return d?{x:d.x,z:d.z,yaw:d.yaw,speed:0}:undefined
}
export function allowedWater(p:Spot,id:PersonalCraft,obstacles:readonly WaterObstacle[]=[]){
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||!isPersonalCraft(id))return false
 const margin=personalBoats[id].clearance
 return Math.abs(p.x)<=bay.x-margin&&Math.abs(p.z)<=bay.z-margin&&bayIslands.every(i=>Math.hypot(p.x-i.x,p.z-i.z)>i.r+margin)&&distanceToDeck(p)>margin&&obstacles.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>margin+o.clearance)
}
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
const finite=(v:number)=>Number.isFinite(v)?v:0
// 80ms cap and swept segment checks prevent crossing land or cutting through an island.
function canTraverse(from:Spot,to:Spot,id:PersonalCraft,obstacles:readonly WaterObstacle[]){
 const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.3))
 for(let i=1;i<=n;i++)if(!allowedWater({x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n},id,obstacles))return false
 return true
}
export function cruiseWater(state:WaterState,id:PersonalCraft,dx:number,dz:number,dt:number,obstacles:readonly WaterObstacle[]=[]):WaterState{
 const spec=personalBoats[id],delta=clamp(finite(dt),0,.08)
 if(!allowedWater(state,id))return personalBerth(2)!
 const power=clamp(Math.hypot(finite(dx),finite(dz)),0,1)
 let yaw=finite(state.yaw),speed=clamp(finite(state.speed),0,spec.speed)
 if(power>.05){
  const target=Math.atan2(finite(dx),finite(dz)),angle=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))
  yaw+=clamp(angle,-spec.turn*delta,spec.turn*delta)
 }
 speed+=(power*spec.speed-speed)*(1-Math.exp(-delta*2.4))
 const to={x:state.x+Math.sin(yaw)*speed*delta,z:state.z+Math.cos(yaw)*speed*delta}
 if(canTraverse(state,to,id,obstacles))return {...to,yaw,speed}
 for(const next of [{x:to.x,z:state.z},{x:state.x,z:to.z}])if(canTraverse(state,next,id,obstacles))return {...next,yaw,speed:speed*.55}
 return {...state,yaw,speed:speed*.30}
}
export type PersonalVoyage={seat:number,id:PersonalCraft,motion:WaterState}
export function departPersonalDock(fleet:Fleet,seat:number):PersonalVoyage|undefined{
 const motion=personalBerth(seat)
 if(!motion||!validFleet(fleet)||!allowedWater(motion,fleet.equipped))return
 return {seat,id:fleet.equipped,motion}
}
export function returnPersonalDock(v:PersonalVoyage):WaterState|undefined{return personalBerth(v.seat)}
