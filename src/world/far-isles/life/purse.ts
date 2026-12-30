import type {IsleId} from '../../travel/station-lines.ts'
import type {IslesLog} from './log.js'
import {fishMiles,isleFish,type IsleFish} from './fish.ts'

export const add=(log:IslesLog,key:string,n=1)=>log[key]=(log[key]??0)+n
/** Puts a fish in the album and the cool box. Answers what is new about it. */
export function keep(log:IslesLog,f:IsleFish,cm:number){
 const best=log['best.'+f.id]??0,size=Math.round(cm*10),fresh=!log['fish.'+f.id]
 add(log,'fish.'+f.id);add(log,'box.'+f.id);add(log,'worth.'+f.id,fishMiles(f,cm))
 if(size>best)log['best.'+f.id]=size
 return {fresh,record:!fresh&&size>best}
}
export const boxOf=(log:IslesLog,isle:IsleId)=>isleFish.filter(f=>f.isle===isle&&log['box.'+f.id]).map(f=>({fish:f,n:log['box.'+f.id]!,miles:log['worth.'+f.id]??0}))
/** Sells everything in the cool box; the album keeps its counts. */
export function sellAll(log:IslesLog,isle:IsleId){
 let miles=0
 for(const {fish,miles:worth} of boxOf(log,isle)){miles+=worth;delete log['box.'+fish.id];delete log['worth.'+fish.id]}
 return miles
}
export const album=(log:IslesLog,isle:IsleId)=>{const all=isleFish.filter(f=>f.isle===isle);return {all,seen:all.filter(f=>log['fish.'+f.id]).length}}
