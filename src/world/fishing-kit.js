// Keep catalog, purchase rules and wire validation shared by client and server.
export const tackle={
 float:[
  {id:'basic',name:'기본 빨간 찌',cost:0,bonus:0,color:0xef493d},
  {id:'leaf',name:'연잎 찌',cost:100,bonus:.15,color:0x67ab69},
  {id:'lantern',name:'달등 찌',cost:300,bonus:.30,color:0xf7b64d},
  {id:'pearl',name:'진주별 찌',cost:700,bonus:.45,color:0x9d90e2}
 ],
 reel:[
  {id:'basic',name:'기본 릴',cost:0,bonus:0,color:0xffbf48},
  {id:'bronze',name:'황동 회전 릴',cost:200,bonus:2,color:0xb57944},
  {id:'silver',name:'은빛 베어링 릴',cost:600,bonus:4,color:0xc4dce2},
  {id:'master',name:'명인 정밀 릴',cost:1500,bonus:6,color:0x709ed5}
 ]
}
const keys=(v,k)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const slots=['float','reel']
const fresh=()=>({owned:[],equipped:'basic'})
function validSlot(value,slot){
 return keys(value,['owned','equipped'])&&Array.isArray(value.owned)&&value.owned.length<=tackle[slot].length-1&&Object.keys(value.owned).length===value.owned.length&&new Set(value.owned).size===value.owned.length&&value.owned.every(id=>id!=='basic'&&tackle[slot].some(item=>item.id===id))&&(value.equipped==='basic'||value.owned.includes(value.equipped))
}
export function validFishingKit(value){
 return keys(value,slots)&&slots.every(slot=>validSlot(value[slot],slot))
}
export function equippedTackle(home,slot){
 const rack=validFishingKit(home.fishingKit)?home.fishingKit[slot]:fresh()
 return tackle[slot].find(item=>item.id===rack.equipped)??tackle[slot][0]
}
export function ownsTackle(home,slot,id){
 return slots.includes(slot)&&(id==='basic'||validFishingKit(home.fishingKit)&&home.fishingKit[slot].owned.includes(id))
}
export function changeTackle(home,slot,id,buy){
 if(!slots.includes(slot)||home.fishingKit!==undefined&&!validFishingKit(home.fishingKit))return false
 const item=tackle[slot].find(entry=>entry.id===id)
 if(!item)return false
 const owned=ownsTackle(home,slot,id)
 if(buy?(owned||!Number.isSafeInteger(home.miles)||home.miles<item.cost):!owned)return false
 const kit=home.fishingKit??{float:fresh(),reel:fresh()},rack=kit[slot]
 if(buy){home.miles-=item.cost;rack.owned.push(id)}
 rack.equipped=id;home.fishingKit=kit
 return true
}
