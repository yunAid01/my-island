import {isTool,type Tool} from './equipment.ts'
import {isPlay} from './play.ts'
import {ids,type Region} from './terrain.ts'
export type Pose={garden?:number,plot?:number,tool?:Tool,trip?:Trip,role:number,zone:Region|'room'|'travel',seed:number,x:number,y:number,z:number,yaw:number,wave:boolean,action:string,age:number}
export function readPose(value:unknown,role:number):Pose|null{
 if(!value||typeof value!=='object')return null
 const p=value as Pose
 if((p.garden!==undefined&&(!Number.isSafeInteger(p.garden)||p.garden<0))||
  (p.plot!==undefined&&(!Number.isInteger(p.plot)||p.plot<0||p.plot>3))||
  (p.tool!==undefined&&!isTool(p.tool))||(p.trip!==undefined&&!validTrip(p.trip))||p.role!==1-role||![...ids,'room','travel'].includes(p.zone)||!Number.isInteger(p.seed)||p.seed<0||p.seed>=100||
  ![p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<220)||!Number.isFinite(p.yaw)||typeof p.wave!=='boolean'||
  (!isPlay(p.action)&&!['','dig','plant','water','harvest','chop','build','fish'].includes(p.action))||!Number.isFinite(p.age)||p.age<0||p.age>2)return null
 return p
}
export const samePlace=(p:Pose,id:Region,seed:number)=>p.zone===id&&(id==='home'||p.seed===seed)
export type Trip={id:string,index:number,variant:number,stage:'offer'|'accept'|'decline'|'walk'|'ready'|'sail'}
function validTrip(trip:Trip){
 return !!trip&&typeof trip.id==='string'&&/^[a-zA-Z0-9-]{1,40}$/.test(trip.id)&&
  Number.isInteger(trip.index)&&trip.index>0&&trip.index<ids.length&&
  Number.isInteger(trip.variant)&&trip.variant>=0&&trip.variant<100&&
  ['offer','accept','decline','walk','ready','sail'].includes(trip.stage)
}
export const matches=(a:Trip,b?:Trip)=>a.id===b?.id&&a.index===b.index&&a.variant===b.variant
