import {furnishings,roomPieces,type RoomPiece} from './furniture.ts'
import {housePlan} from './house-plan.ts'
import {deskItems,roomOptions,roomParts,type RoomDecor} from './room-decor.ts'

// Calling at the other pair's door. Their save never leaves their phone: once the
// owner says yes, only the look of each room is sent, as plain numbers.
export type VisitDesign=RoomDecor&{pieces:RoomPiece[],desk:number}
export type VisitMail=
 {kind:'ask',id:string}|{kind:'no',id:string}|{kind:'yes',id:string,level:number}|
 {kind:'room',id:string,room:number,level:number,decor:number[],desk:number,pieces:number[]}
export const visitWait=26000,visitRetry=4000

const whole=(v:unknown,max:number):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<max
export const otherPair=(a:number,b:number)=>Math.floor(a/2)!==Math.floor(b/2)

export function packRoom(id:string,level:number,room:number,d:RoomDecor&{pieces?:RoomPiece[],desk?:number}):VisitMail{
 return {kind:'room',id,room,level,decor:roomParts.map(k=>d[k]),desk:d.desk??1,pieces:(d.pieces??[]).flatMap(p=>[p.index,p.x*2,p.z*2,p.turn])}
}
export function readVisit(raw:unknown):VisitMail|undefined{
 if(!raw||typeof raw!=='object')return
 const m=raw as Record<string,unknown>,{kind,id}=m
 if(typeof id!=='string'||!/^[-\w]{1,64}$/.test(id))return
 if(kind==='ask'||kind==='no')return {kind,id}
 if(!whole(m.level,4))return
 if(kind==='yes')return {kind,id,level:m.level}
 if(kind!=='room'||!whole(m.room,m.level+1)||!whole(m.desk,deskItems.length))return
 const {decor,pieces}=m
 if(!Array.isArray(decor)||decor.length!==roomParts.length||!roomParts.every((k,i)=>whole(decor[i],roomOptions[k].length)))return
 if(!Array.isArray(pieces)||pieces.length%4||pieces.length>280||!pieces.every(n=>Number.isInteger(n)))return
 return {kind,id,room:m.room,level:m.level,decor:[...decor],desk:m.desk,pieces:[...pieces]}
}
export function unpackRoom(m:Extract<VisitMail,{kind:'room'}>):VisitDesign{
 const raw:RoomPiece[]=[]
 for(let i=0;i<m.pieces.length;i+=4){
  const [index,x,z,turn]=m.pieces.slice(i,i+4) as [number,number,number,number]
  if(furnishings[index])raw.push({index,x:x/2,z:z/2,turn})
 }
 const decor=Object.fromEntries(roomParts.map((k,i)=>[k,m.decor[i]])) as RoomDecor
 return {...decor,desk:m.desk,pieces:roomPieces(raw,housePlan(m.level,m.room),raw.map(p=>p.index))}
}
