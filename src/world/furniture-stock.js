export const furnitureKinds=81
const validIndex=i=>Number.isSafeInteger(i)&&i>=0&&i<furnitureKinds
export function validFurnitureRooms(value,owned){
 if(value===null||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)return false
 const used=Array(furnitureKinds).fill(0)
 for(const [key,pieces] of Object.entries(value)){
  if(!/^(?:[01]\.[0-3]|2\.0)$/.test(key)||!Array.isArray(pieces)||pieces.length>70||Object.keys(pieces).length!==pieces.length)return false
  for(const p of pieces){
   if(!p||typeof p!=='object'||Object.keys(p).length!==4||!validIndex(p.index)||!Number.isSafeInteger(p.x*2)||!Number.isSafeInteger(p.z*2)||typeof p.x!=='number'||typeof p.z!=='number'||Math.abs(p.x)>11||Math.abs(p.z)>8||!Number.isInteger(p.turn)||p.turn<0||p.turn>3)return false
   used[p.index]++
  }
 }
 return used.every((n,i)=>n<=owned.filter(j=>j===i).length)
}
export function freeFurniture(owned,rooms,key,index){
 return owned.filter(i=>i===index).length-Object.entries(rooms).filter(([k])=>k!==key).flatMap(([,pieces])=>pieces).filter(p=>p.index===index).length
}
