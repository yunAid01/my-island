import {isPlay} from './play.ts'
import {ids,type Region} from './terrain.ts'
export type Pose={role:number,zone:Region|'room'|'travel',seed:number,x:number,y:number,z:number,yaw:number,wave:boolean,action:string,age:number}
export function readPose(value:unknown,role:number):Pose|null{
 if(!value||typeof value!=='object')return null
 const p=value as Pose
 if(p.role!==1-role||![...ids,'room','travel'].includes(p.zone)||!Number.isInteger(p.seed)||p.seed<0||p.seed>=100||
  ![p.x,p.y,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<220)||!Number.isFinite(p.yaw)||typeof p.wave!=='boolean'||
  (!isPlay(p.action)&&!['','dig','plant','water','harvest','chop','build','fish'].includes(p.action))||!Number.isFinite(p.age)||p.age<0||p.age>2)return null
 return p
}
export const samePlace=(p:Pose,id:Region,seed:number)=>p.zone===id&&(id==='home'||p.seed===seed)
