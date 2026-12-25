// The shared wire record is optional in legacy profiles. A free raft is
// always available; the paid ladder is acquired exactly once, in order.
export const watercraft={
 raft:{name:'나무 뗏목',price:0,speed:3.8,turn:2.65,clearance:2.8},
 banana:{name:'바나나 보트',price:180,speed:6.4,turn:1.8,clearance:5.6},
 motorboat:{name:'파도 모터보트',price:650,speed:10,turn:2.45,clearance:3.3},
 yacht:{name:'별빛 요트',price:1600,speed:12.6,turn:1.7,clearance:4.1}
}
export const craftOrder=['raft','banana','motorboat','yacht']
const paid=craftOrder.slice(1)
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
export const isWatercraft=id=>typeof id==='string'&&Object.hasOwn(watercraft,id)
export function validWatercraft(value){
 return record(value)&&Object.keys(value).length===2&&Object.hasOwn(value,'owned')&&Object.hasOwn(value,'equipped')&&
  Array.isArray(value.owned)&&value.owned.length<=paid.length&&Object.keys(value.owned).length===value.owned.length&&
  value.owned.every((id,i)=>id===paid[i])&&
  (value.equipped==='raft'||value.owned.includes(value.equipped))
}
const kit=home=>validWatercraft(home.watercraft)?home.watercraft:{owned:[],equipped:'raft'}
export const equippedWatercraft=home=>kit(home).equipped
export const ownsWatercraft=(home,id)=>isWatercraft(id)&&(id==='raft'||kit(home).owned.includes(id))
export function canBuyWatercraft(home,id){
 return isWatercraft(id)&&id===paid[kit(home).owned.length]&&Number.isSafeInteger(home.miles)&&home.miles>=watercraft[id].price
}
export function buyWatercraft(home,id){
 if(!canBuyWatercraft(home,id))return false
 home.watercraft={owned:[...kit(home).owned,id],equipped:id};home.miles-=watercraft[id].price
 return true
}
export function equipWatercraft(home,id){
 if(!ownsWatercraft(home,id))return false
 home.watercraft={owned:[...kit(home).owned],equipped:id};return true
}
// A buoy-edged, recreational sea area. No ground spot, harbor route, or
// saved player coordinates are changed; clearance includes the tow boat.
export const waterBounds={x:25,z:22}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const finite=v=>Number.isFinite(v)?v:0
export const watercraftStart=()=>({x:0,z:-13,yaw:0,speed:0})
export const watercraftSwell=(x,z,t)=>.11*Math.sin(.21*x+.16*z-t*1.4)+.055*Math.sin(-.3*x+.28*z-t*1.9)
export function steerWatercraft(state,id,dx,dz,dt){
 const craft=watercraft[isWatercraft(id)?id:'raft']
 const delta=clamp(finite(dt),0,.08),power=clamp(Math.hypot(finite(dx),finite(dz)),0,1)
 const xLimit=waterBounds.x-craft.clearance,zLimit=waterBounds.z-craft.clearance
 let yaw=finite(state.yaw),speed=clamp(finite(state.speed),0,craft.speed)
 if(power>.05){
  const angle=Math.atan2(finite(dx),finite(dz))
  const turn=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))
  yaw+=clamp(turn,-craft.turn*delta,craft.turn*delta)
 }
 speed+=(craft.speed*power-speed)*(1-Math.exp(-delta*2.4))
 const x=clamp(finite(state.x)+Math.sin(yaw)*speed*delta,-xLimit,xLimit)
 const z=clamp(finite(state.z)+Math.cos(yaw)*speed*delta,-zLimit,zLimit)
 const edge=Math.abs(x)>=xLimit-.001||Math.abs(z)>=zLimit-.001
 if(edge)speed*=.74
 return {x,z,yaw,speed}
}
