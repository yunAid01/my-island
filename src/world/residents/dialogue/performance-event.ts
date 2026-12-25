const valid=(actor:string)=>/^[0-3]$/.test(actor)
// 0 absent, 1 player chose to prepare the performance, 2 completed by an actual
// uninterrupted local dance. Transient frame time is never persisted.
export function performanceEvent(raw:unknown={}){
 const records:Record<string,number>={}
 if(raw&&typeof raw==='object')for(const actor of ['0','1','2','3']){
  const n=(raw as Record<string,number>)[actor]
  if(n===1||n===2)records[actor]=n
 }
 let current='',elapsed=0,watching=false
 return {
  armed:(actor:string)=>records[actor]===1,completed:(actor:string)=>records[actor]===2,
  arm(actor:string){
   if(!valid(actor)||records[actor])return false
   records[actor]=1;return true
  },
  tick(actor:string,dt:number,localDance:boolean){
   if(actor!==current||!localDance){current=actor;elapsed=0;watching=false}
   if(!valid(actor)||!localDance)return {watching:false,changed:false}
   if(records[actor]===1){
    watching=true;elapsed+=Number.isFinite(dt)?Math.min(.25,Math.max(0,dt)):0
    if(elapsed>=8-1e-9){records[actor]=2;return {watching:true,changed:true}}
   }
   return {watching,changed:false}
  },
  snapshot:()=>({...records})
 }
}
