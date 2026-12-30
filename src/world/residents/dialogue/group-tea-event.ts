import {snackDuration,type Snack} from '../../plaza/snack.ts'
const actorValid=(actor:string)=>/^[0-3]$/.test(actor)
const pairValid=(members:readonly number[]|undefined)=>members?.length===2&&members.includes(3)&&members.includes(4)
export function groupTeaEvent(raw:unknown={}){
 const done:Record<string,true>={}
 if(raw&&typeof raw==='object')for(const key of ['0','1','2','3'])if((raw as Record<string,unknown>)[key]===true)done[key]=true
 let actor='',age=0
 return {
  available:(key:string,members:readonly number[])=>actorValid(key)&&!done[key]&&!!pairValid(members),
  completed:(key:string)=>done[key]===true,
  begin(key:string,members:readonly number[]){
   if(!actorValid(key)||done[key]||!pairValid(members)||actor)return false
   actor=key;age=0;return true
  },
  tick(key:string,members:readonly number[]|undefined,dt:number):{snack?:Snack,changed:boolean}{
   if(!actor||key!==actor||!pairValid(members)){actor='';age=0;return {changed:false}}
   age+=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0
   const changed=!done[key]&&age>=1.6-1e-9
   if(changed)done[key]=true
   if(age>=snackDuration){actor='';age=0;return {changed}}
   return {snack:{kind:'tea',age},changed}
  },
  snapshot:()=>({...done})
 }
}
