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
