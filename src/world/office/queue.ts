// Cells can be pressed faster than anybody can walk between beds, so jobs wait
// their turn. One starts only when the previous walk and work are both over.
type Step={key:string,run:()=>void}
export function workQueue(ctx:{busy:()=>boolean,free:()=>boolean,refused:()=>void}){
 let waiting:Step[]=[],now:string|undefined
 return {
  add(key:string,run:()=>void){if(now!==key&&!waiting.some(s=>s.key===key))waiting.push({key,run})},
  drop(key:string){waiting=waiting.filter(s=>s.key!==key)},
  place:(key:string)=>now===key?0:waiting.findIndex(s=>s.key===key)+1||undefined,
  tick(){
   if(ctx.busy())return
   now=undefined
   if(!waiting.length)return
   if(!ctx.free()){waiting=[];ctx.refused();return}
   const next=waiting.shift()!
   now=next.key;next.run()
  }
 }
}
