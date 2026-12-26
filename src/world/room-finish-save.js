// Optional v1 save extension. Finishes belong to the profile owner's own
// room index, never to whichever other house they visited on this device.
export const roomFinishLimits=Object.freeze({wall:6,floor:4,quilt:7,rug:7,bedside:4,cabinet:4,desk:3})
/** @typedef {{wall:number,floor:number,quilt:number,rug:number,bedside:number,cabinet:number,desk:number}} RoomFinish */
/** @typedef {Record<string,RoomFinish>} RoomFinishes */
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
/** @param {unknown} value @returns {value is RoomFinish} */
export function validRoomFinish(value){
 if(!record(value)||Object.keys(value).length!==Object.keys(roomFinishLimits).length)return false
 return Object.entries(roomFinishLimits).every(([key,limit])=>Object.hasOwn(value,key)&&Number.isInteger(value[key])&&value[key]>=0&&value[key]<limit)
}
/** @param {unknown} value @param {number} [level] @returns {value is RoomFinishes} */
export function validRoomFinishes(value,level=3){
 return Number.isInteger(level)&&level>=0&&level<=3&&record(value)&&Object.entries(value).every(([key,finish])=>/^[0-3]$/.test(key)&&Number(key)<=level&&validRoomFinish(finish))
}
